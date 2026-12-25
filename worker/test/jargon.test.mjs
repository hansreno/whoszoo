import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// v1.9.22 jargon pass (Hans's words, 2026-12-24): Haiku/Sonnet → Quick /
// Thorough, the bare "38%" badge → "38% full", ↺ Context Reset → ↺ Fresh start,
// Token Saver → Forget voice chats, Cold Storage → Vault. The ¢ / $ marks in the
// command menu get a one-line legend, and no everyday tooltip talks about tokens.

const root = new URL("../../frontend/", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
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

const text = (app, id) => app.w.document.getElementById(id).textContent.trim();

test("the header uses the plain names in English", async () => {
  const app = await boot();
  try {
    assert.equal(text(app, "model-btn"), "Quick");
    app.w.document.getElementById("model-btn").click();
    assert.equal(text(app, "model-btn"), "Thorough");
    assert.match(text(app, "memory-badge"), /^\d+% full$/);
    app.w.eval("updateDeepRecordBadge(3)");
    assert.equal(text(app, "deep-record-badge").replace(/\s+/g, " "), "🔐 Vault 3");
    assert.equal(text(app, "conv-reset-ctx"), "↺ Fresh start");
    assert.match(app.w.document.querySelector('[data-i18n="settings.label-token-saver"]').textContent, /^Forget voice chats$/);
    assert.match(text(app, "vault-context-bar"), /vault record in context/);
  } finally { app.close(); }
});

test("the plain names follow the app language", async () => {
  const app = await boot("es");
  try {
    const es = app.w.eval("LOCALES.es");
    assert.equal(text(app, "model-btn"), es["model.quick"]);
    assert.notEqual(es["model.quick"], "Quick");
    assert.equal(text(app, "memory-badge"), es["everyday.badge-full"].replace("{pct}", text(app, "memory-badge").match(/\d+%/)[0]));
    app.w.eval("updateDeepRecordBadge(2)");
    assert.ok(text(app, "deep-record-badge").includes(es["header.vault"]));
    assert.ok(text(app, "vault-context-bar").includes(es["everyday.vault-in-context"]));
    assert.equal(text(app, "vault-context-clear"), es["everyday.vault-clear"]);
  } finally { app.close(); }
});

test("the memory badge tooltip explains itself without tokens", async () => {
  const app = await boot();
  try {
    app.w.eval("_historyTokens = 20000; updateMemoryBadge(_workingBytes)");
    const title = app.w.document.getElementById("memory-badge").title;
    assert.doesNotMatch(title, /token|budget/i);
    assert.match(title, /this chat \d+%/);
  } finally { app.close(); }
});

test("the command menu explains ¢ and $ when they appear", async () => {
  const app = await boot();
  try {
    const en = app.w.eval("LOCALES.en");
    const input = app.w.document.getElementById("input");
    input.value = "/archive";
    app.w.eval("updateCmdSuggestions()");
    const legend = app.w.document.querySelector("#cmd-suggestions .cmd-legend");
    assert.ok(legend, "legend shown when a costed command is listed");
    assert.equal(legend.textContent, en["cmd.cost-legend"]);
    assert.equal(app.w.document.querySelectorAll("#cmd-suggestions .cmd-suggestion .cmd-legend").length, 0);
    input.value = "/hel";
    app.w.eval("updateCmdSuggestions()");
    assert.equal(app.w.document.querySelector("#cmd-suggestions .cmd-legend"), null);
  } finally { app.close(); }
});

test("everyday English text no longer uses the old jargon", async () => {
  const app = await boot();
  try {
    const en = app.w.eval("LOCALES.en");
    const all = Object.values(en).join("\n");
    assert.doesNotMatch(all, /cold storage|Context Reset|Token Saver/i);
    const plain = Object.entries(en).filter(([k]) =>
      /^(tooltip\.(badge-|cache-|model-|cls-btn|conv-ctx-suffix|conv-reset-ctx)|toast\.model-|settings\.(label|hint)-token-saver|header\.|everyday\.(divider-label|context-warning|cache-|badge-full)|archive\.tip\.)/.test(k));
    assert.ok(plain.length >= 15, "checked keys exist");
    for (const [k, v] of plain) assert.doesNotMatch(v, /\btokens?\b/i, k);
    for (const [k, v] of plain.filter(([k]) => !k.startsWith("tooltip.model-"))) assert.doesNotMatch(v, /Haiku|Sonnet/, k);
  } finally { app.close(); }
});

test("no old jargon is left as literal text in the page or the code", () => {
  assert.doesNotMatch(html, /Cold Storage|cold storage record|Context Reset|>Token Saver<|>Haiku</);
  assert.doesNotMatch(appSrc, /"💾 cached"|textContent = modelPref === "sonnet" \? "Sonnet"/);
});
