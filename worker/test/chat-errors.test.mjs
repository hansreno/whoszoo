import { test } from "node:test";
import assert from "node:assert/strict";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// v1.9.16: a failed chat turn shows ONE plain-language message with a
// Try again button — not an apology bubble, an "Error: Failed to fetch" line
// and a toast with the same raw text.

const OVERLOADED = 'Claude API error: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}';

const open = (fakes = {}, storage = {}) => loadVoiceApp({ device: "desktop", inputMode: "auto", fakes, storage });
const send = async (app, text = "Who is Lily?") => {
  app.w.document.getElementById("input").value = text;
  await app.click("send-btn");
  await app.advance(1500);
};
const bubbles = (app) => [...app.w.document.querySelectorAll("#messages .message")];
const errorsShown = (app) => [...app.w.document.querySelectorAll("#messages .message-error")];
const toastShown = (app) => !app.w.document.getElementById("toast").classList.contains("hidden");
const button = (el, cls) => el.querySelector(`.${cls}`);

async function failOnce(fakes, storage) {
  const app = await open(fakes, storage);
  const before = bubbles(app).length;
  await send(app);
  return { app, added: bubbles(app).slice(before) };
}

test("a failed turn adds exactly one message, with no raw error line and no toast", async () => {
  const { app, added } = await failOnce({ routes: { "/chat": "error" } });
  try {
    const nonUser = added.filter((el) => !el.classList.contains("user"));
    assert.equal(nonUser.length, 1, `one message, got: ${nonUser.map((e) => e.textContent).join(" | ")}`);
    assert.ok(nonUser[0].classList.contains("message-error"));
    const visible = nonUser[0].cloneNode(true);
    visible.querySelector(".error-details")?.remove(); // hidden behind Details on purpose
    assert.doesNotMatch(visible.textContent, /Failed to fetch|Error:/, "no raw technical text in the visible message");
    assert.equal(toastShown(app), false, "no toast in text chat");
  } finally { app.close(); }
});

test("no connection: says the server couldn't be reached", async () => {
  const { app } = await failOnce({ routes: { "/chat": "error" } });
  try {
    assert.match(errorsShown(app)[0].textContent, /Couldn't reach your memory/);
  } finally { app.close(); }
});

test("offline phone: says you're offline", async () => {
  const app = await open({ routes: { "/chat": "error" } });
  try {
    Object.defineProperty(app.w.navigator, "onLine", { configurable: true, get: () => false });
    await send(app);
    assert.match(errorsShown(app)[0].textContent, /You're offline/);
  } finally { app.close(); }
});

test("Claude overloaded: says Claude is busy", async () => {
  const { app } = await failOnce({ responses: { "/chat": { status: 502, body: { ok: false, error: OVERLOADED } } } });
  try {
    assert.match(errorsShown(app)[0].textContent, /Claude is busy/);
  } finally { app.close(); }
});

test("daily cap: explains it and offers Open Settings", async () => {
  const { app } = await failOnce({ responses: { "/chat": { status: 402, body: { ok: false, error: "daily_cap_exceeded", spent: 1.02, cap: 1 } } } });
  try {
    const el = errorsShown(app)[0];
    assert.match(el.textContent, /spend limit/);
    const btn = button(el, "error-settings-btn");
    assert.ok(btn, "an Open Settings button");
    btn.click();
    assert.equal(app.w.document.getElementById("settings-panel").classList.contains("hidden"), false, "settings opened");
  } finally { app.close(); }
});

test("session expired (401): says so and locks the app", async () => {
  const { app } = await failOnce({ routes: { "/chat": "401" } });
  try {
    assert.match(errorsShown(app)[0].textContent, /session ended/i);
    assert.equal(app.w.document.getElementById("chat-screen").classList.contains("hidden"), true, "locked");
  } finally { app.close(); }
});

test("an unknown failure is plain, with the technical text behind Details", async () => {
  const { app } = await failOnce({ responses: { "/chat": { status: 500, body: { ok: false, error: "kv_write_failed: quota" } } } });
  try {
    const el = errorsShown(app)[0];
    assert.match(el.textContent, /Something went wrong/);
    const details = el.querySelector(".error-details");
    assert.ok(details && details.classList.contains("hidden"), "details hidden at first");
    button(el, "error-details-btn").click();
    assert.equal(details.classList.contains("hidden"), false);
    assert.match(details.textContent, /kv_write_failed/);
  } finally { app.close(); }
});

test("Try again resends the same message and removes the error", async () => {
  const app = await open({ routes: { "/chat": "error" } });
  try {
    await send(app, "Who is Lily?");
    const el = errorsShown(app)[0];
    app.ctl.cfg.routes["/chat"] = "ok";
    button(el, "error-retry-btn").click();
    await app.advance(1500);
    assert.equal(app.counts["/chat"], 2, "a second /chat request");
    assert.equal(el.isConnected, false, "the error message is gone");
  } finally { app.close(); }
});

test("the message is in the app's language", async () => {
  const { app } = await failOnce({ routes: { "/chat": "error" } }, { whoszoo_lang: "es" });
  try {
    const el = errorsShown(app)[0];
    assert.doesNotMatch(el.textContent, /Couldn't reach/);
    assert.match(button(el, "error-retry-btn").textContent, /Reintentar|Intentar/);
  } finally { app.close(); }
});

test("voice mode: the failure plays a tone, shows a toast, and stays in the chat", async () => {
  const app = await loadVoiceApp({ device: "android", inputMode: "auto", fakes: { routes: { "/chat": "error" } } });
  try {
    app.w.eval("window.__tones = 0; const __pt = playErrorTone; playErrorTone = () => { window.__tones++; __pt(); };");
    await app.press("conv-btn"); await app.advance(100);
    app.recognizer().result("Remind me about Lily"); await app.advance(3000);
    assert.equal(app.w.__tones, 1, "one error tone");
    assert.equal(toastShown(app), true, "a toast over the voice screen");
    assert.equal(errorsShown(app).length, 1, "the failure is in the chat for after voice mode");
  } finally { app.close(); }
});

test("commands say what failed in plain words (no 'Failed to fetch')", async () => {
  const app = await open({ routes: { "/costs": "error" } });
  try {
    await send(app, "/costs");
    const texts = [...app.w.document.querySelectorAll("#messages .message.system")].map((el) => el.textContent);
    const line = texts.find((x) => /Could not load costs/.test(x));
    assert.ok(line, `a costs failure line, got: ${texts.join(" | ")}`);
    assert.match(line, /couldn't reach your memory/);
    assert.doesNotMatch(line, /Failed to fetch/);
  } finally { app.close(); }
});

test("Try again doesn't show your message twice", async () => {
  const app = await open({ routes: { "/chat": "error" } });
  try {
    await send(app, "Who is Lily?");
    app.ctl.cfg.routes["/chat"] = "ok";
    button(errorsShown(app)[0], "error-retry-btn").click();
    await app.advance(1500);
    const mine = [...app.w.document.querySelectorAll("#messages .message.user")].filter((el) => el.textContent === "Who is Lily?");
    assert.equal(mine.length, 1);
  } finally { app.close(); }
});

test("Try again resends an attached file too", async () => {
  const app = await open({ routes: { "/chat": "error" } });
  try {
    app.w.eval('pendingAttachments = [{ type: "text", text: "Lily likes horses", name: "note.txt" }]');
    await send(app, "Summarise this");
    app.ctl.cfg.routes["/chat"] = "ok";
    button(errorsShown(app)[0], "error-retry-btn").click();
    await app.advance(1500);
    const sent = app.w.eval("JSON.stringify(messages.filter(m => m.role === 'user').map(m => m.content))");
    assert.match(sent, /\[Attached file: note\.txt\]/);
    assert.equal(JSON.parse(sent).length, 1, "one user turn in the history, not two");
  } finally { app.close(); }
});

for (const [name, body, status] of [
  ["spend limit", { ok: false, error: "daily_cap_exceeded" }, 402],
  ["memory full", { ok: false, error: "memory_overflow", detail: "too big" }, 413],
]) {
  test(`no Try again on ${name}: retrying can't succeed`, async () => {
    const { app } = await failOnce({ responses: { "/chat": { status, body } } });
    try {
      assert.equal(button(errorsShown(app)[0], "error-retry-btn"), null);
    } finally { app.close(); }
  });
}

test("Chrome's mid-reply 'network error' counts as a connection problem", async () => {
  const app = await open();
  try {
    assert.equal(app.w.eval('classifyError(new Error("network error"))'), "error.network");
    assert.notEqual(app.w.eval('errorText(new Error(""))'), "", "never an empty message");
  } finally { app.close(); }
});
