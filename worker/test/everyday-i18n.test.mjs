import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// v1.9.17: the everyday screens follow the chosen language. Before this, about
// 85 messages and button labels on surfaces everyone meets (start-up offers,
// the welcome card, save/edit/delete windows, export and import, voice labels,
// the "Search archive?" hint) were hard-coded English, and several translated
// buttons flipped back to English after being used ("Save" after saving).

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const appSrc = readFileSync(join(root, "frontend", "app.js"), "utf8");
const code = appSrc.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

function loadLocales() {
  const src = readFileSync(join(root, "frontend", "locales.js"), "utf8");
  const g = { localStorage: { getItem: () => null, setItem() {} }, document: { querySelectorAll: () => [], documentElement: {} }, navigator: { language: "en" } };
  return new Function(...Object.keys(g), `${src};return LOCALES`)(...Object.values(g));
}

// English that must now come from locales.js, never from app.js itself.
const NO_LONGER_HARDCODED = [
  "was interrupted. Restore it?", "Restore session", "Journal session restored",
  "cancelled by the inactivity lock", "Sign out of WhosWhoZoo?",
  "Enable fingerprint unlock to sign in", "Enable fingerprint",
  "Starting up...", "Session expired. Tap to sign in again.", "Could not load memories:",
  "Reload record", "consider resetting to reduce token usage", "Claude only sees messages below this point.",
  "Who's in your zoo?", "Tell me about the people in your life",
  "Photo preview not available.", "View record →", "Could not open record.", "Unrecognized write action",
  "Open existing loop →", "Could not load content.", "Delete failed:",
  "Please select an image file.", "HEIC photos aren't supported", "Photo too large", "Photo attach failed",
  "Could not save photo reference", "Still there? Checking in...", "Saving journal...",
  "Backup exported:", "Verification failed:", "Building zip…", "Import complete —", "Memory system reset. Reloading…",
  "Couldn't polish entry", "Journal entry wasn't saved", "Search archive?", "Search cold storage?",
  "response was cut off before it could be parsed", "could not be parsed and were skipped",
  "Hide passphrase", "no restore path if deleted", "Loop closed ✓", "Loop reopened",
];

test("everyday messages are no longer hard-coded English in app.js", () => {
  const left = NO_LONGER_HARDCODED.filter((s) => code.includes(s));
  assert.deepEqual(left, [], `still hard-coded: ${left.join(" | ")}`);
});

test("buttons go back to their translated label after use, not to English", () => {
  for (const s of ['textContent = "Save"', 'textContent = "Export"', 'textContent = "Continue"', 'textContent = "Decrypt"',
    'textContent = "Download Zip"', 'textContent = "Overwrite Memory"', 'textContent = "Reset Memory"',
    'textContent = "Update passphrase"', 'textContent = "Settings"', 'placeholder = "Ask your memory..."']) {
    assert.ok(!code.includes(s), `still resets to English: ${s}`);
  }
});

test("every new everyday key is translated in es, fr and hi", () => {
  const L = loadLocales();
  const prefixes = ["everyday."];
  const keys = Object.keys(L.en).filter((k) => prefixes.some((p) => k.startsWith(p)));
  assert.ok(keys.length >= 50, `expected the everyday keys, found ${keys.length}`);
  for (const lang of ["es", "fr", "hi"]) {
    const missing = keys.filter((k) => !(k in L[lang]));
    assert.deepEqual(missing, [], `${lang} missing ${missing.join(", ")}`);
    // Placeholders like {error} must survive translation, or the message loses its detail.
    for (const k of keys) {
      const want = (L.en[k].match(/\{\w+\}/g) || []).sort().join();
      const got = (L[lang][k].match(/\{\w+\}/g) || []).sort().join();
      assert.equal(got, want, `${lang} ${k} placeholders`);
    }
  }
});

async function bootIn(lang, storage = {}) {
  const responses = {
    "/healthz": { status: 200, body: { ok: true, files: [], totalBytes: 1000, archiveBytes: 0, deepRecordCount: 0 } },
    "/loginLog": { status: 200, body: { ok: true, logins: [] } },
    "/diagnostics": { status: 200, body: { ok: false } },
    "/getMemoryFile?filename=loops.md": { status: 200, body: "", type: "text/plain" },
    "/getMemoryFile?filename=people.md": { status: 200, body: "", type: "text/plain" },
  };
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_lang: lang, ...storage }, fakes: { responses } });
  app.w.eval("show(chatScreen); startSession(true)");
  await app.advance(3000);
  return app;
}

test("in Spanish, the welcome card is in Spanish", async () => {
  const app = await bootIn("es");
  try {
    const es = app.w.eval("LOCALES.es");
    const title = app.w.document.querySelector(".welcome-card-title");
    assert.ok(title, "welcome card shown to a new user");
    assert.equal(title.textContent, es["everyday.welcome-title"]);
    assert.equal(app.w.document.querySelector(".welcome-card-sub").textContent, es["everyday.welcome-sub"]);
  } finally { app.close(); }
});

test("in French, a context reset says so in French", async () => {
  const app = await bootIn("fr", { whoszoo_welcomed: "1" });
  try {
    const fr = app.w.eval("LOCALES.fr");
    app.w.eval("appendContextDivider()");
    const text = app.w.document.querySelector(".context-divider-text");
    assert.equal(text.textContent, fr["everyday.divider-text"]);
  } finally { app.close(); }
});

test("in Hindi, the long-chat warning is in Hindi with the count filled in", async () => {
  const app = await bootIn("hi", { whoszoo_welcomed: "1" });
  try {
    const hi = app.w.eval("LOCALES.hi");
    app.w.eval("for (let i = 0; i < 12; i++) messages.push({ role: 'user', content: 'q' }, { role: 'assistant', content: 'a' }); appendContextWarning()");
    const text = app.w.document.querySelector(".context-warning-text").textContent;
    assert.equal(text, hi["everyday.context-warning"].replace("{n}", "12"));
  } finally { app.close(); }
});

test("in English nothing changes for the welcome card", async () => {
  const app = await bootIn("en");
  try {
    assert.equal(app.w.document.querySelector(".welcome-card-title").textContent, "Who's in your zoo?");
  } finally { app.close(); }
});

test("in Spanish, Settings and the backup windows written into the page are in Spanish", async () => {
  const app = await bootIn("es", { whoszoo_welcomed: "1" });
  try {
    const es = app.w.eval("LOCALES.es");
    const d = app.w.document;
    assert.ok(d.getElementById("panel-change-passphrase").textContent.includes(es["settings.btn-change-passphrase"]));
    assert.ok(d.getElementById("panel-advanced-toggle").textContent.includes(es["everyday.settings-advanced"]));
    assert.equal(d.querySelector('#panel-timeout option[value="60"]').textContent, es["everyday.opt-1hour"]);
    assert.equal(d.querySelector('#panel-cost-cap option[value="5"]').textContent, es["everyday.opt-cap-5"]);
    assert.equal(d.getElementById("edit-modal-close-loop-btn").textContent, es["everyday.close-loop"]);
    assert.equal(d.getElementById("reset-access-key").placeholder, es["everyday.reset-access-ph"]);
    assert.equal(d.getElementById("import-confirm-input").placeholder, es["everyday.import-confirm-ph"]);
    const exportDesc = d.querySelector("#export-modal .backup-modal-desc");
    assert.ok(exportDesc.textContent.startsWith(es["everyday.export-desc-html"].replace(/<[^>]+>/g, "").slice(0, 20)));
  } finally { app.close(); }
});

test("the typed confirmation words stay English in every language, because the app checks them", () => {
  const L = loadLocales();
  for (const lang of ["en", "es", "fr", "hi"]) {
    assert.ok(L[lang]["everyday.delete-type-html"].includes("<strong>delete</strong>"), `${lang} delete`);
    assert.ok(L[lang]["everyday.reset-type-html"].includes("<strong>reset</strong>"), `${lang} reset`);
    assert.ok(L[lang]["everyday.import-type-html"].includes("<strong>overwrite</strong>"), `${lang} overwrite`);
    assert.ok(L[lang]["everyday.zip-type-html"].includes("<strong>unencrypted</strong>"), `${lang} unencrypted`);
    assert.ok(L[lang]["everyday.import-confirm-ph"].includes('"overwrite"'), `${lang} overwrite placeholder`);
  }
});

test("the delete window says which word to type, in the chosen language", async () => {
  const app = await bootIn("es", { whoszoo_welcomed: "1" });
  try {
    const d = app.w.document;
    const hint = () => d.querySelector('#delete-modal [data-i18n-html="everyday.delete-type-html"]');
    app.w.eval('showDeleteModal("people.md", "Ann Lee", null, true)');
    assert.ok(hint().textContent.includes("Ann Lee"), `asks for the record name: ${hint().textContent}`);
    assert.ok(hint().textContent.startsWith("Escribe"), hint().textContent);
    assert.equal(d.getElementById("delete-modal-input").placeholder, 'Escribe "Ann Lee" para confirmar');
    app.w.eval('showDeleteModal("people.md", "Ann Lee", null, false)');
    assert.ok(hint().textContent.includes("delete"), hint().textContent);
  } finally { app.close(); }
});

test("a name with a $ sign is filled in exactly, not garbled", async () => {
  const app = await bootIn("en", { whoszoo_welcomed: "1" });
  try {
    // String.replace treats $& and $$ in the replacement as patterns.
    assert.equal(app.w.eval('t("everyday.saved", { title: "Cash $$ fund $&" })'), '"Cash $$ fund $&" saved.');
  } finally { app.close(); }
});
