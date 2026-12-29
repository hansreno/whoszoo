// Scriptable fakes for every browser API voice mode touches. Each call is
// recorded into `trace`. The fidelity defaults in `cfg` model real browsers;
// change them only per scenario, and never to make a scenario pass.
export function installFakes(window, opts) {
  const { clock, trace, device } = opts;
  const t0 = clock.now();
  const rec = (k, d = {}) => trace.push({ t: clock.now() - t0, k, ...d });
  const cfg = {
    recognitionStopAsyncMs: 40,  // Chrome: stop() → onend arrives later
    abortSyncOnEnd: true,        // Chrome: abort() → onend synchronously (the PTT code relies on this)
    recorderStopAsyncMs: 10,     // MediaRecorder.stop() → dataavailable + onstop arrive later
    gumDelayMs: 0,               // getUserMedia resolve delay
    gumPlan: [],                 // per-call [{ delayMs, reject }]; empty → { delayMs: gumDelayMs }
    latencyMs: {},               // path -> response delay (default 200 ms)
    decodeDelayMs: 0,            // decodeAudioData resolve delay
    decodeFails: false,          // decodeAudioData rejects with EncodingError
    attributed: [],              // what the /attributeSources fake returns
    micLabel: "Default",          // MediaStreamTrack.label of the fake microphone
    audioSession: false,         // expose navigator.audioSession (iOS 17+ WebKit) — opt-in
    wakeLock: false,             // expose navigator.wakeLock (Chrome, Safari 16.4+) — opt-in; hiding the page releases it
    audioSessionInterrupts: false, // true, or a type ("playback"): setting it interrupts running contexts
    resumeBlocked: false,        // resume() outside a gesture leaves an interrupted context interrupted
    audioContextState: "running",
    micSourceSuspends: false,    // Android phone speaker (observed 2026-12-21): a context reading the mic is left suspended until resume()
    suspendedResumeFailures: 0,  // the first N resume() calls on a suspended context leave it suspended
    playbackSuspends: false,     // Android Auto, phone speaker, after exit + re-enter (observed 2026-12-21): starting a reply suspends the player, which then never ends it
    speechSynthesis: device === "iphone" ? "noop" : "plays", // iOS ignores speak() outside a gesture
    transcript: "Remind me about Lily",
    reply: "Lily turns seven next Saturday.",
    routes: {},                  // path -> "ok" | "429" | "503" | "error" | "hang"
    responses: {},               // path (or path + query) -> { status, body, type }: an exact server reply (overrides routes); { stream, end } streams that chat reply, with `end` added to its last event
    ...(opts.fakes || {}),
  };
  const counts = {};
  const unrouted = [];
  const recognizers = [];
  let level = 0;

  // ---- clock ----
  for (const k of ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "requestAnimationFrame", "cancelAnimationFrame"]) {
    window[k] = clock[k];
  }
  const RealDate = window.Date;
  window.Date = class extends RealDate {
    constructor(...a) { if (a.length === 0) super(clock.now()); else super(...a); }
    static now() { return clock.now(); }
  };
  Object.defineProperty(window.performance, "now", { configurable: true, value: () => clock.now() - t0 });

  // ---- small gaps in jsdom ----
  if (!window.TextDecoder) window.TextDecoder = TextDecoder;
  if (!window.TextEncoder) window.TextEncoder = TextEncoder;
  let blobSeq = 0;
  window.URL.createObjectURL = () => `blob:fake/${++blobSeq}`;
  window.URL.revokeObjectURL = () => {};
  window.Element.prototype.setPointerCapture = function () {};
  window.Element.prototype.releasePointerCapture = function () {};
  window.Element.prototype.hasPointerCapture = function () { return false; };
  window.Element.prototype.scrollIntoView = function () {};
  window.scrollTo = () => {};
  window.HTMLMediaElement.prototype.play = function () { rec("media.play"); return Promise.resolve(); };
  window.HTMLMediaElement.prototype.pause = function () {};
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Object.defineProperty(window.navigator, "vibrate", { configurable: true, value: () => true });
  let vis = "visible";
  Object.defineProperty(window.document, "visibilityState", { configurable: true, get: () => vis });
  Object.defineProperty(window.document, "hidden", { configurable: true, get: () => vis === "hidden" });

  // ---- microphone ----
  let streamSeq = 0;
  const makeStream = () => {
    const id = ++streamSeq;
    let enabled = true;
    const track = {
      kind: "audio", label: cfg.micLabel, muted: false, readyState: "live", onended: null,
      stop() { if (this.readyState === "live") { this.readyState = "ended"; rec("track.stop", { stream: id }); } },
    };
    Object.defineProperty(track, "enabled", {
      get: () => enabled,
      set: (v) => { if (enabled !== !!v) { enabled = !!v; rec("track.enabled", { stream: id, value: enabled }); } },
    });
    return { id, getTracks: () => [track], getAudioTracks: () => [track] };
  };
  const deviceListeners = [];
  Object.defineProperty(window.navigator, "mediaDevices", {
    configurable: true,
    value: {
      addEventListener(type, fn) { if (type === "devicechange") deviceListeners.push(fn); },
      removeEventListener() {},
      getUserMedia() {
        rec("getUserMedia");
        const step = cfg.gumPlan.length ? cfg.gumPlan.shift() : { delayMs: cfg.gumDelayMs };
        return new Promise((res, rej) => clock.setTimeout(() => {
          if (step.reject) {
            rec("getUserMedia.rejected");
            const e = new Error("Permission denied"); e.name = "NotAllowedError";
            return rej(e);
          }
          const s = makeStream();
          rec("getUserMedia.resolved", { stream: s.id });
          res(s);
        }, step.delayMs || 0));
      },
    },
  });

  window.MediaRecorder = class {
    static isTypeSupported(t) { return device === "iphone" ? t === "audio/mp4" : t === "audio/webm"; }
    constructor(stream, o = {}) {
      this.stream = stream; this.mimeType = o.mimeType || ""; this.state = "inactive";
      this.ondataavailable = null; this.onstop = null; this._timer = null;
      rec("recorder.new", { stream: stream.id });
    }
    start(slice) {
      this.state = "recording"; rec("recorder.start");
      if (slice) this._timer = clock.setInterval(() => this._emit(), slice);
    }
    _emit() {
      if (this.ondataavailable) this.ondataavailable({ data: new window.Blob([new Uint8Array(800)], { type: this.mimeType || "audio/webm" }) });
    }
    stop() {
      if (this.state === "inactive") return;
      this.state = "inactive"; clock.clearInterval(this._timer); rec("recorder.stop");
      clock.setTimeout(() => { this._emit(); if (this.onstop) this.onstop(); }, cfg.recorderStopAsyncMs);
    }
  };

  // ---- audio output and the silence detector ----
  let ctxSeq = 0;
  const contexts = [];
  class FakeAudioContext {
    constructor() { this.id = ++ctxSeq; this.state = cfg.audioContextState; this.destination = {}; this._ls = []; contexts.push(this); rec("audioContext.new", { ctx: this.id }); }
    addEventListener(t, fn) { if (t === "statechange") this._ls.push(fn); }
    removeEventListener(t, fn) { this._ls = this._ls.filter((f) => f !== fn); }
    _setState(v) { this.state = v; clock.setTimeout(() => { for (const fn of this._ls.slice()) fn(); }, 0); }
    get currentTime() { return (clock.now() - t0) / 1000; }
    resume() {
      rec("audioContext.resume", { ctx: this.id });
      if (this.state === "interrupted" && cfg.resumeBlocked) return Promise.resolve();
      if (this.state === "suspended" && cfg.suspendedResumeFailures > 0) { cfg.suspendedResumeFailures--; return Promise.resolve(); }
      if (this.state !== "closed") this.state = "running";
      return Promise.resolve();
    }
    close() { rec("audioContext.close", { ctx: this.id }); this.state = "closed"; return Promise.resolve(); }
    // A disabled or stopped track delivers silence, as in a real browser — and so
    // does any analyser whose context isn't running (a suspended context processes nothing).
    createAnalyser() { const ctx = this; return { fftSize: 1024, _stream: null, getFloatTimeDomainData(buf) { const tr = this._stream && this._stream.getTracks()[0]; buf.fill(ctx.state !== "running" || (tr && (!tr.enabled || tr.readyState !== "live")) ? 0 : level); } }; }
    createMediaStreamSource(stream) {
      if (cfg.micSourceSuspends && this.state === "running") { this.state = "suspended"; rec("audioContext.suspended", { ctx: this.id }); }
      return { connect(node) { if (node) node._stream = stream; return node; } };
    }
    createOscillator() {
      // A real oscillator fires onended at its stop() time; the mic-on chime
      // closes its short-lived AudioContext from there.
      const p = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
      const ctx = this;
      const osc = { type: "sine", frequency: p, onended: null, connect(n) { return n; }, start() {},
        stop(at) { clock.setTimeout(() => { if (osc.onended) osc.onended(); }, Math.max(0, ((at || 0) - ctx.currentTime) * 1000)); } };
      return osc;
    }
    createGain() {
      const p = { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
      return { gain: p, connect(n) { return n; } };
    }
    decodeAudioData() {
      if (cfg.decodeFails) { const e = new Error("Decoding failed"); e.name = "EncodingError"; return Promise.reject(e); }
      if (!cfg.decodeDelayMs) return Promise.resolve({ duration: 1.5 });
      return new Promise((r) => clock.setTimeout(() => r({ duration: 1.5 }), cfg.decodeDelayMs));
    }
    createBufferSource() {
      const ctx = this;
      return {
        buffer: null, onended: null, _t: null, connect() {}, disconnect() {},
        start() {
          rec("tts.play", { ctx: ctx.id });
          // A suspended context's clock stops, so its sources never fire onended.
          if (cfg.playbackSuspends && ctx.state === "running") { ctx._setState("suspended"); rec("audioContext.suspended", { ctx: ctx.id }); return; }
          this._t = clock.setTimeout(() => { if (this.onended) this.onended(); }, ((this.buffer && this.buffer.duration) || 1) * 1000); },
        stop() { rec("tts.stop"); clock.clearTimeout(this._t); },
      };
    }
  }
  window.AudioContext = FakeAudioContext;
  if (cfg.audioSession) {
    let type = "auto";
    Object.defineProperty(window.navigator, "audioSession", { configurable: true, value: {
      get type() { return type; },
      set type(v) {
        type = v; rec("audioSession.type", { v });
        if (cfg.audioSessionInterrupts === true || cfg.audioSessionInterrupts === v) for (const c of contexts) if (c.state === "running") { c.state = "interrupted"; rec("audioContext.interrupted", { ctx: c.id }); }
      },
    } });
  }
  // Screen wake lock: as in real browsers, a request from a hidden page is
  // refused and hiding the page releases every held lock (firing "release").
  const wakeLocks = [];
  if (cfg.wakeLock) {
    Object.defineProperty(window.navigator, "wakeLock", { configurable: true, value: {
      request(type) {
        rec("wakeLock.request", { type });
        if (vis !== "visible") { const e = new Error("Page not visible"); e.name = "NotAllowedError"; return Promise.reject(e); }
        const listeners = [];
        const s = {
          type, released: false,
          addEventListener(t, fn) { if (t === "release") listeners.push(fn); },
          release() { if (!s.released) { s.released = true; rec("wakeLock.release"); for (const fn of listeners) fn(); } return Promise.resolve(); },
          _system() { if (!s.released) { s.released = true; rec("wakeLock.systemRelease"); for (const fn of listeners) fn(); } },
        };
        wakeLocks.push(s);
        return Promise.resolve(s);
      },
    } });
  }
  // HTMLAudioElement playback (jsdom has none): records and ends after 1 s.
  window.Audio = class FakeAudio {
    constructor(src) { this.src = src; this.onended = null; this.onerror = null; this._t = null; }
    play() { rec("audio.play"); this._t = clock.setTimeout(() => { if (this.onended) this.onended(); }, 1000); return Promise.resolve(); }
    pause() { rec("audio.pause"); clock.clearTimeout(this._t); }
  };
  window.webkitAudioContext = FakeAudioContext;

  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; this.onend = null; this.onerror = null; } };
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: {
      speak(u) { rec("browserVoice.speak", { chars: u.text.length }); if (cfg.speechSynthesis === "plays") clock.setTimeout(() => { if (u.onend) u.onend(); }, 1000); },
      cancel() { rec("browserVoice.cancel"); },
    },
  });

  // ---- browser speech recognition (Auto mode) ----
  class FakeRecognition {
    constructor() {
      this.id = recognizers.length + 1; recognizers.push(this);
      this.lang = ""; this.interimResults = false; this.continuous = false;
      this.onresult = null; this.onend = null; this.onerror = null;
      this._results = []; this._active = false;
      rec("recognizer.new", { r: this.id });
    }
    start() { this._active = true; rec("recognizer.start", { r: this.id }); }
    stop() {
      if (!this._active) return;
      this._active = false; rec("recognizer.stop", { r: this.id });
      clock.setTimeout(() => { if (this.onend) this.onend(); }, cfg.recognitionStopAsyncMs);
    }
    abort() {
      const was = this._active; this._active = false; rec("recognizer.abort", { r: this.id });
      if (was && cfg.abortSyncOnEnd && this.onend) this.onend();
    }
    // scenario helpers
    result(text, isFinal = true) {
      const r = [{ transcript: text }]; r.isFinal = isFinal;
      this._results.push(r);
      const ev = { resultIndex: this._results.length - 1, results: this._results.slice() };
      if (!isFinal) this._results.pop();
      if (this.onresult) this.onresult(ev);
    }
    end() { this._active = false; if (this.onend) this.onend(); }
    error(code) { this._active = false; if (this.onerror) this.onerror({ error: code }); }
  }
  window.SpeechRecognition = FakeRecognition;
  window.webkitSpeechRecognition = FakeRecognition;

  // ---- network ----
  const abortErr = () => new window.DOMException("The operation was aborted.", "AbortError");
  const respond = (status, body, type = "application/json", extra = {}) => ({
    ok: status >= 200 && status < 300, status,
    headers: { get: (k) => (k.toLowerCase() === "content-type" ? type : (extra[k.toLowerCase()] ?? null)) },
    json: async () => (typeof body === "string" ? JSON.parse(body) : body),
    text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
    arrayBuffer: async () => (body instanceof ArrayBuffer ? body : new ArrayBuffer(0)),
    blob: async () => new window.Blob([body instanceof ArrayBuffer ? new Uint8Array(body) : ""], { type }),
  });
  const chatStream = (text, signal, end = {}) => {
    const enc = new TextEncoder();
    const third = Math.ceil(text.length / 3);
    const events = [0, 1, 2].map(i => text.slice(i * third, (i + 1) * third)).filter(Boolean)
      .map(v => `data: ${JSON.stringify({ t: "d", v })}\n\n`);
    events.push(`data: ${JSON.stringify({ t: "z", v: text, u: { input_tokens: 10, output_tokens: 5 }, ...end })}\n\n`);
    let i = 0;
    const r = respond(200, "", "text/event-stream");
    r.body = {
      getReader: () => ({
        read: () => new Promise((res, rej) => {
          if (signal && signal.aborted) return rej(abortErr());
          if (i >= events.length) return res({ done: true, value: undefined });
          const chunk = events[i++];
          clock.setTimeout(() => (signal && signal.aborted ? rej(abortErr()) : res({ done: false, value: enc.encode(chunk) })), 100);
        }),
        cancel() { return Promise.resolve(); },
        releaseLock() {},
      }),
    };
    return r;
  };
  window.fetch = (input, init = {}) => {
    const url = new URL(typeof input === "string" ? input : input.url, "https://example.test");
    const path = url.pathname;
    counts[path] = (counts[path] || 0) + 1;
    const mode = cfg.routes[path] || "ok";
    rec("fetch", { path, mode });
    if (path === "/transfer" && (init.method || "GET") === "POST") {
      try { rec("fetch.body", { path, body: JSON.parse(init.body) }); } catch { rec("fetch.body", { path, body: null }); }
    }
    const signal = init.signal;
    return new Promise((res, rej) => {
      if (signal) {
        if (signal.aborted) return rej(abortErr());
        signal.addEventListener("abort", () => { rec("fetch.aborted", { path }); rej(abortErr()); });
      }
      const later = (fn) => clock.setTimeout(fn, cfg.latencyMs[path] ?? 200);
      const custom = cfg.responses[path + url.search] || cfg.responses[path];
      if (custom?.stream) return later(() => res(chatStream(custom.stream, signal, custom.end)));
      if (custom) return later(() => res(respond(custom.status, custom.body, custom.type)));
      if (mode === "hang") return;
      if (mode === "error") return later(() => rej(new TypeError("Failed to fetch")));
      if (mode === "429") return later(() => res(respond(429, { ok: false, error: "voice_allowance_exhausted" })));
      if (mode === "503") return later(() => res(respond(503, { ok: false, error: "ai_not_configured" })));
      if (mode === "404") return later(() => res(respond(404, { ok: false, error: "not found" })));
      if (mode === "413") return later(() => res(respond(413, { ok: false, error: "transfer_too_large" })));
      if (mode === "401") return later(() => res(respond(401, "Unauthorized", "text/plain")));
      // ElevenLabs out of credits: the worker re-voiced the reply with Aura-1 and says so.
      if (mode === "fallback-credits") return later(() => res(respond(200, new ArrayBuffer(2000), "audio/mpeg", { "x-voice-fallback": "elevenlabs_credits" })));
      // ElevenLabs out of credits and Cloudflare unavailable too.
      if (mode === "credits-exhausted") return later(() => res(respond(502, { ok: false, error: "voice_credits_exhausted" })));
      switch (path) {
        case "/auth": return later(() => res(respond(200, { ok: true, token: "t2", expiresAt: Date.now() + 86400000 })));
        case "/transfer":
          if ((init.method || "GET") === "POST") return later(() => res(respond(200, { ok: true, expiresAt: Date.now() + 43200000 })));
          return later(() => res(respond(200, cfg.transferPending ?? { ok: true, pending: false })));
        case "/transferClaim":
          if (cfg.transferPayload) return later(() => res(respond(200, { ok: true, transfer: cfg.transferPayload })));
          return later(() => res(respond(404, { ok: false, error: "none_pending" })));
        case "/version": return later(() => res(respond(200, { ok: true, version: "0.0.0" })));
        case "/authStatus": return later(() => res(respond(200, { initialized: true })));
        case "/transcribe": return later(() => res(respond(200, { ok: true, text: cfg.transcript })));
        case "/speak": return later(() => res(respond(200, new ArrayBuffer(2000), "audio/mpeg")));
        case "/chat": return later(() => res(chatStream(cfg.reply, signal)));
        case "/getMemoryFile": return later(() => res(respond(200, "## Lily\n- Daughter of Maria\n", "text/plain")));
        case "/attributeSources": return later(() => res(respond(200, { ok: true, sources: cfg.attributed || [] })));
        case "/patchMemoryFile":
        case "/insertSection":
        case "/replaceSection": return later(() => res(respond(200, { ok: true, hash: "h1" })));
        default:
          unrouted.push(path); rec("fetch.unrouted", { path });
          return later(() => rej(new Error(`unrouted request: ${path}`)));
      }
    });
  };

  return {
    cfg, counts, unrouted, recognizers, rec,
    setLevel(v) { level = v; rec("level", { v }); },
    deviceChange() { rec("devicechange"); for (const fn of deviceListeners) fn(new window.Event("devicechange")); },
    setVisibility(v) {
      vis = v; rec("visibility", { v });
      if (v === "hidden") for (const s of wakeLocks) s._system();
      window.document.dispatchEvent(new window.Event("visibilitychange"));
    },
  };
}
