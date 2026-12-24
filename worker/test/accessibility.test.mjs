import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// v1.9.21: phones never show hover tooltips, and screen readers need a name
// for every button. Icon-only buttons (↺ 📋 ⚙ 📎 🎙 ↑ ■ ✕ …) carry an
// aria-label in the chosen language; the phone's "reduce motion" setting stops
// the decorative animations; and running text is never smaller than 12 px.

const root = new URL("../../frontend/", import.meta.url);
const css = readFileSync(new URL("style.css", root), "utf8");
const appSrc = readFileSync(new URL("app.js", root), "utf8");

async function boot(lang = "en") {
  const responses = {
    "/healthz": { status: 200, body: { ok: true, files: [], totalBytes: 1000, archiveBytes: 0, deepRecordCount: 0 } },
    "/loginLog": { status: 200, body: { ok: true, logins: [] } },
    "/diagnostics": { status: 200, body: { ok: false } },
    "/getMemoryFile?filename=loops.md": { status: 200, body: "", type: "text/plain" },
    "/getMemoryFile?filename=people.md": { status: 200, body: "", type: "text/plain" },
  };
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_lang: lang, whoszoo_welcomed: "1" }, fakes: { responses } });
  app.w.eval("show(chatScreen); startSession(true)");
  await app.advance(3000);
  return app;
}

const symbolOnly = (el) => el.textContent.trim() !== "" && !/\p{L}/u.test(el.textContent);

test("every icon-only button on the page has a spoken name", async () => {
  const app = await boot();
  try {
    const unnamed = [...app.w.document.querySelectorAll("button")]
      .filter((b) => symbolOnly(b) && !(b.getAttribute("aria-label") || "").trim())
      .map((b) => b.id || b.className || b.textContent);
    assert.deepEqual(unnamed, []);
  } finally { app.close(); }
});

test("button names follow the app language", async () => {
  const app = await boot("es");
  try {
    const es = app.w.eval("LOCALES.es");
    const label = (id) => app.w.document.getElementById(id).getAttribute("aria-label");
    assert.equal(label("cls-btn"), es["tooltip.cls-btn"]);
    assert.equal(label("send-btn"), es["tooltip.send"]);
    assert.equal(label("conv-mute"), es["tooltip.conv-mute"]);
    assert.equal(label("edit-modal-find-prev"), es["tooltip.find-prev"]);
    assert.equal(label("photo-lightbox-next"), es["tooltip.photo-next"]);
  } finally { app.close(); }
});

test("the mute button says whether it is on", async () => {
  const app = await boot();
  try {
    const mute = app.w.document.getElementById("conv-mute");
    assert.equal(mute.getAttribute("aria-pressed"), "false");
    app.w.eval("toggleMute()");
    assert.equal(mute.getAttribute("aria-pressed"), "true");
    app.w.eval("toggleMute()");
    assert.equal(mute.getAttribute("aria-pressed"), "false");
  } finally { app.close(); }
});

test("the memory badge can be reached and used without a mouse, and is named", async () => {
  const app = await boot();
  try {
    const badge = app.w.document.getElementById("memory-badge");
    app.w.eval("updateMemoryBadge(40000)");
    assert.equal(badge.getAttribute("tabindex"), "0");
    assert.ok(badge.getAttribute("aria-label"), "has a name");
    assert.equal(badge.getAttribute("aria-label"), badge.title);
    app.w.eval("window.__sent = []; sendMessage = (t) => { window.__sent.push(t); };");
    badge.dispatchEvent(new app.w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    assert.equal(app.w.eval("JSON.stringify(window.__sent)"), '["/diagnostics"]');
  } finally { app.close(); }
});

test("buttons built in code with only ✕ get a name", () => {
  const lines = appSrc.split("\n");
  const missing = [];
  lines.forEach((l, i) => {
    const m = l.match(/(\w+)\.textContent = "✕"/);
    if (!m) return;
    const near = lines.slice(Math.max(0, i - 6), i + 6).join("\n");
    if (!near.includes(`${m[1]}.setAttribute("aria-label", t(`)) missing.push(`line ${i + 1}: ${m[1]}`);
  });
  assert.deepEqual(missing, []);
});

test("no hard-coded English button names", () => {
  assert.ok(!/aria-label="[A-Za-z]/.test(readFileSync(new URL("index.html", root), "utf8")), "index.html");
  assert.ok(!/setAttribute\("aria-label", "[A-Za-z]/.test(appSrc), "app.js");
});

test("reduce motion stops the looping animations", () => {
  const block = css.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/);
  assert.ok(block, "a prefers-reduced-motion block exists");
  for (const sel of [".conv-orb.listening", ".conv-orb.thinking", ".conv-orb.speaking", ".conv-label--starting", ".conv-mute-btn.muted"]) {
    assert.ok(block[1].includes(sel), `${sel} is calmed`);
  }
  assert.ok(/animation:\s*none/.test(block[1]));
});

test("no text is smaller than 12 px, except the small header and voice-screen chips", () => {
  const CHIPS = [".ready-badge", ".memory-badge", ".deep-record-badge", ".model-btn", ".archive-btn", ".context-reset-btn", ".voice-btn", ".cache-badge", ".cmd-cost", ".photo-thumb-delete"];
  const small = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const f = m[2].match(/font-size:\s*([\d.]+)px/);
    if (!f || +f[1] >= 12) continue;
    const sel = m[1].replace(/\/\*[\s\S]*?\*\//g, "").trim();
    if (!CHIPS.includes(sel)) small.push(`${sel} ${f[1]}px`);
  }
  assert.deepEqual(small, []);
});
