import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// v1.9.18: the memory-tidying screens follow the chosen language — search,
// browse, archive and cold storage (/archive, /deep, /restore, /recall), the
// review windows, compact, audit, /journal-flush, the edit window's tier
// buttons and the "memory is filling up" guidance. Commands themselves
// (/archive-review, /browse people…) stay as typed, and so do file names.

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const appSrc = readFileSync(join(root, "frontend", "app.js"), "utf8");
const code = appSrc.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

function loadLocales() {
  const src = readFileSync(join(root, "frontend", "locales.js"), "utf8");
  const g = { localStorage: { getItem: () => null, setItem() {} }, document: { querySelectorAll: () => [], documentElement: {} }, navigator: { language: "en" } };
  return new Function(...Object.keys(g), `${src};return LOCALES`)(...Object.values(g));
}

const NO_LONGER_HARDCODED = [
  "Nothing dismissed yet.", "Deep-archive ignored", "Prune ghosts", "Un-ignore", "ghost entries",
  "for cold storage candidates", "Searching all archived tiers", "No archived heading matches",
  "Tap one to restore to active memory", "Tap one to archive", "Tap one to move to cold storage",
  "It is now in your active memory", "Move to Cold Storage", "to cold storage.", "Browsing ",
  "Usage: /browse", "for verbose records", "(no heading match", "enable 📦 Archive to include older records",
  "Searching all records for references", "mentioning \"", "Could not load record content",
  "Restore to active", ">Use in chat<", "loaded from cold storage", "Loading cold storage contents",
  "Cold storage is empty.", "Tip: type /recall", "Searching cold storage for", "cold storage record",
  "No journal entries older than", "journal entr${", "Download zip + Move", "Running Quick audit",
  "Run Deep scan", "Deep scan cancelled", "Memory audit (", "First audit on this memory", "skipped — Deep scan only",
  "Same header appears in this file", "Open status with past Due", "Could not save ignore",
  "missing file/section reference", "No archive candidates found", "candidate${", "select all ${",
  "Archiving ${", "No cold storage candidates found", "temporary storage hiccup", "Cannot save empty content",
  "First line must be the ## header", "Header changed — keep", "Content looks too short",
  "memory looks tight", "verbose record${", "Compaction level:", "Older timeline entries will be collapsed",
  "AFTER — edit below", "No compaction needed at this level", "KB saved from working memory",
  "\"→ Archive\"", "\"Cold Storage\"", "Unsupported tier transition", "Save failed before move",
  "No matches", "Your memory is starting to fill up", "You've got a substantial archive", "Memory at ${stat}",
  "Saved confirmed —", "could not verify KV read-back", "Saved and verified.", "A closed loop named",
  "Cancelled — nothing saved", "🔗 View sources", "Checking sources…", "No specific records were used",
  "Cited by the answer but not found", "Polishing entry...", "Unknown command:", "memory updates ready",
  "Memory update ready", "for verbosity...",
  "No contacts found in", "Estimated token addition", "Consider importing a smaller batch", "contact${",
  "Importing ${", "already existed (skipped)", "Import done —",
  "Login history:", "No login history recorded yet.", "unknown location", "(up to 20 stored)",
  "Could not load login history", "Type / to see all commands", "Most useful:", "browse & edit records (free)",
  "no internet access", "Full command reference",
];

test("tidying screens are no longer hard-coded English in app.js", () => {
  const left = NO_LONGER_HARDCODED.filter((s) => code.includes(s));
  assert.deepEqual(left, [], `still hard-coded: ${left.join(" | ")}`);
});

test("every tidying key is translated in es, fr and hi, with the same placeholders", () => {
  const L = loadLocales();
  const keys = Object.keys(L.en).filter((k) => ["tidy.", "contacts.", "help.", "security."].some((p) => k.startsWith(p)));
  assert.ok(keys.length >= 200, `expected the tidying keys, found ${keys.length}`);
  for (const lang of ["es", "fr", "hi"]) {
    const missing = keys.filter((k) => !(k in L[lang]));
    assert.deepEqual(missing, [], `${lang} missing ${missing.join(", ")}`);
    for (const k of keys) {
      const want = (L.en[k].match(/\{\w+\}/g) || []).sort().join();
      const got = (L[lang][k].match(/\{\w+\}/g) || []).sort().join();
      assert.equal(got, want, `${lang} ${k} placeholders`);
      // Commands are typed as-is in every language.
      for (const cmd of (L.en[k].match(/(?:^|\s)\/[a-z][a-z-]+/g) || []).map((c) => c.trim())) {
        assert.ok(L[lang][k].includes(cmd), `${lang} ${k} keeps ${cmd}`);
      }
    }
  }
});

async function bootIn(lang, extra = {}) {
  const responses = {
    "/healthz": { status: 200, body: { ok: true, files: [], totalBytes: 1000, archiveBytes: 0, deepRecordCount: 0 } },
    "/loginLog": { status: 200, body: { ok: true, logins: [] } },
    "/diagnostics": { status: 200, body: { ok: false } },
    "/getMemoryFile?filename=loops.md": { status: 200, body: "", type: "text/plain" },
    "/getMemoryFile?filename=people.md": { status: 200, body: "", type: "text/plain" },
    ...extra,
  };
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_lang: lang, whoszoo_welcomed: "1" }, fakes: { responses } });
  app.w.eval("show(chatScreen); startSession(true)");
  await app.advance(3000);
  return app;
}

test("in Spanish, the archive review window is in Spanish", async () => {
  const app = await bootIn("es");
  try {
    const es = app.w.eval("LOCALES.es");
    const d = app.w.document;
    app.w.eval('showArchiveModal([{ file: "people.md", sectionTitle: "Ann Lee", reason: "old" }, { file: "people.md", sectionTitle: "Bo", reason: "old" }])');
    const body = d.getElementById("archive-modal-body");
    assert.equal(body.querySelector(".archive-modal-count").textContent, es["tidy.candidates-found-many"].replace("{n}", "2"));
    assert.equal(body.querySelector(".archive-group-header span").textContent, es["tidy.select-all"].replace("{file}", "PEOPLE").replace("{n}", "2"));
    assert.equal(body.querySelector(".archive-view-btn").textContent, es["tidy.view"]);
    assert.equal(body.querySelector(".archive-skip-btn").textContent, es["tidy.skip"]);
    assert.equal(d.getElementById("archive-modal-confirm").textContent, es["modal.btn-archive-confirm"].replace("{n}", "0"));
  } finally { app.close(); }
});

test("in French, the compact window's levels and labels are in French", async () => {
  const app = await bootIn("fr");
  try {
    const fr = app.w.eval("LOCALES.fr");
    const d = app.w.document;
    app.w.eval('showCompactModal([{ file: "people.md", sectionTitle: "Ann Lee", verbosityScore: 7, tokenSavings: 30 }])');
    const body = d.getElementById("compact-modal-body");
    assert.equal(body.querySelector(".compact-modal-count").textContent, fr["tidy.compact-count-one"]);
    assert.equal(body.querySelector(".compact-edit-btn").textContent, fr["tidy.load"]);
    assert.equal(body.querySelector(".compact-savings-badge").textContent, fr["tidy.smaller"].replace("{n}", "30"));
    const chips = [...body.querySelectorAll(".compact-level-chip")].map((c) => c.textContent);
    assert.deepEqual(chips, [fr["tidy.level-normal"], fr["tidy.level-medium"], fr["tidy.level-high"]]);
    assert.equal(body.querySelector(".compact-section-label").textContent, fr["tidy.before"]);
  } finally { app.close(); }
});

test("in Hindi, the memory-filling-up guidance is in Hindi with the numbers filled in", async () => {
  const app = await bootIn("hi");
  try {
    const hi = app.w.eval("LOCALES.hi");
    const intro = app.w.eval('_firstTimeIntro({ track: "AB", activeK: 90, archiveK: 40, combinedPct: 72 })');
    const stat = hi["tidy.health-stat"].replace("{active}", "90").replace("{archive}", "40").replace("{pct}", "72");
    assert.equal(intro, hi["tidy.health-intro-ab"].replace("{stat}", stat));
    const nudge = app.w.eval('_repeatNudge({ tier: "warn", track: "B", activeK: 90, archiveK: 40, combinedPct: 88 })');
    assert.ok(nudge.includes("/deep-review") && nudge.includes("88"), nudge);
    assert.ok(/[\u0900-\u097F]/.test(nudge), "written in Devanagari");
  } finally { app.close(); }
});

test("in English, the guidance text is exactly what it was before", async () => {
  const app = await bootIn("en");
  try {
    assert.equal(app.w.eval('_repeatNudge({ tier: "info", track: "A", activeK: 90, archiveK: 10, combinedPct: 72 })'),
      "📦 Memory at 72% combined (90K active + 10K archive). /archive-review to surface candidates, or /browse to see records by size.");
    const intro = app.w.eval('_firstTimeIntro({ track: "A", activeK: 90, archiveK: 10, combinedPct: 72 })');
    assert.ok(intro.startsWith("📦 Your memory is starting to fill up — **90K active + 10K archive · 72% of Claude's budget combined.**\n\nWhosWhoZoo's memory has three tiers"), intro);
    assert.ok(intro.endsWith("No rush. Run any of these when you have five minutes."));
  } finally { app.close(); }
});

test("in Spanish, the edit window's tier buttons and move question are in Spanish", async () => {
  const app = await bootIn("es");
  try {
    const es = app.w.eval("LOCALES.es");
    const d = app.w.document;
    assert.equal(app.w.eval('tierLabel("archive")'), es["tidy.tier-label-archive"]);
    app.w.eval('editModalTa.dataset.file = "archive_people.md"; resetTierButtons()');
    const b1 = d.getElementById("edit-modal-move-btn1"), b2 = d.getElementById("edit-modal-move-btn2");
    assert.equal(b1.textContent, es["tidy.to-active"]);
    assert.equal(b2.textContent, es["tidy.to-cold"]);
    b2.click();
    assert.equal(d.getElementById("edit-modal-confirm-label").textContent, es["tidy.move-to-tier"].replace("{tier}", es["tidy.tier-label-cold"]));
  } finally { app.close(); }
});

test("in Spanish, /browse shows Spanish headings and a Spanish count", async () => {
  const app = await bootIn("es", {
    "/browseFile?filename=people.md": { status: 200, body: { ok: true, sections: [{ title: "Ann Lee", tokLabel: "~120" }, { title: "Bo", tokLabel: "~80" }] } },
  });
  try {
    const es = app.w.eval("LOCALES.es");
    app.w.eval('inputEl.value = "/browse people"; sendMessage()');
    await app.advance(1000);
    const d = app.w.document;
    const msgs = [...d.querySelectorAll("#messages .message.system")].map((m) => m.firstChild?.textContent || "");
    const want = es["tidy.browse-count-many"].replace("{tier}", es["tidy.tier-active"]).replace("{file}", "people").replace("{n}", "2");
    assert.ok(msgs.some((t) => t.startsWith(want)), `count line: ${msgs.join(" | ")}`);
    const cols = [...d.querySelectorAll(".browse-header-col")].map((c) => c.textContent);
    assert.deepEqual(cols, [es["tidy.col-name"], es["tidy.col-size"]]);
  } finally { app.close(); }
});

test("audit categories show translated names, and a category the app doesn't know keeps the worker's English name", async () => {
  const app = await bootIn("fr");
  try {
    const fr = app.w.eval("LOCALES.fr");
    assert.equal(app.w.eval('auditCatLabel({ id: "near-duplicates", label: "Near-duplicates" })'), fr["tidy.cat.near-duplicates"]);
    assert.equal(app.w.eval('auditCatLabel({ id: "brand-new-check", label: "Brand New Check" })'), "Brand New Check");
  } finally { app.close(); }
});

test("every audit category the worker defines has a translated name", async () => {
  const { AUDIT_CATEGORIES } = await import("../src/audit-detectors.js");
  const L = loadLocales();
  for (const cat of AUDIT_CATEGORIES) {
    assert.equal(L.en[`tidy.cat.${cat.id}`], cat.label, `English name for ${cat.id} matches the worker`);
  }
});

test("compact checks still work in Spanish", async () => {
  const app = await bootIn("es");
  try {
    const es = app.w.eval("LOCALES.es");
    assert.equal(app.w.eval('validateCompactEdit("", "Ann")'), es["tidy.val-empty"]);
    assert.equal(app.w.eval('validateCompactEdit("hola", "Ann")'), es["tidy.val-first-line"].replace("{title}", "Ann"));
    assert.equal(app.w.eval(`validateCompactEdit("## Ann\\nx", "Ann", "## Ann\\n" + "y".repeat(500))`), es["tidy.val-too-short"]);
  } finally { app.close(); }
});

test("in Spanish, /import-contacts talks in Spanish from the count to the summary", async () => {
  const app = await bootIn("es", { "/insertSection": { status: 200, body: { ok: true } } });
  try {
    const es = app.w.eval("LOCALES.es");
    const d = app.w.document;
    const input = d.getElementById("import-contacts-input");
    const vcf = "BEGIN:VCARD\nFN:Ann Lee\nEND:VCARD\nBEGIN:VCARD\nFN:Bo Chan\nEND:VCARD\n";
    Object.defineProperty(input, "files", { configurable: true, value: [{ name: "contactos.vcf", text: async () => vcf }] });
    input.dispatchEvent(new app.w.Event("change"));
    await app.advance(500);
    const last = () => [...d.querySelectorAll("#messages .message.system")].pop();
    const found = es["contacts.found-many"].replace("{n}", "2").replace("{file}", "contactos.vcf").replace("{warn}", "");
    assert.ok(last().textContent.startsWith(found), last().textContent);
    const [importBtn, cancelBtn] = last().querySelectorAll("button");
    assert.equal(importBtn.textContent, es["contacts.import-btn"].replace("{n}", "2"));
    assert.equal(cancelBtn.textContent, es["modal.btn-cancel"]);
    importBtn.click();
    await app.advance(2000);
    const done = es["contacts.done"].replace("{parts}", es["contacts.added-many"].replace("{n}", "2"));
    assert.equal(last().textContent, done);
  } finally { app.close(); }
});

test("in Spanish, /help's summary is in Spanish and keeps every command", async () => {
  const app = await bootIn("es");
  try {
    const es = app.w.eval("LOCALES.es");
    app.w.eval('inputEl.value = "/help"; sendMessage()');
    await app.advance(500);
    const msg = [...app.w.document.querySelectorAll("#messages .message.system")].pop();
    const text = msg.textContent;
    for (const k of ["help.summary-intro", "help.most-useful", "help.line-edit", "help.line-cls", "help.no-internet"]) {
      assert.ok(text.includes(es[k]), `${k} in: ${text}`);
    }
    for (const cmd of ["/edit", "/references", "/archive", "/recall", "/costs", "/cls"]) assert.ok(text.includes(cmd), cmd);
    assert.equal(msg.querySelector("a").textContent, es["help.full-link"]);
  } finally { app.close(); }
});

test("in Hindi, /security shows the login history in Hindi", async () => {
  const at = "2026-12-20T15:04:00Z";
  const app = await bootIn("hi", {
    "/loginLog": { status: 200, body: { ok: true, logins: [{ at, ua: "Desktop · Chrome", method: "passphrase" }] } },
  });
  try {
    const hi = app.w.eval("LOCALES.hi");
    app.w.eval('inputEl.value = "/security"; sendMessage()');
    await app.advance(500);
    const text = [...app.w.document.querySelectorAll("#messages .message.system")].pop().textContent;
    assert.ok(text.startsWith(hi["security.title"]), text);
    assert.ok(text.includes(hi["security.unknown-location"]), text);
    assert.ok(text.includes(hi["security.method.passphrase"]), text);
    assert.ok(text.includes(hi["security.count-one"].replace("{n}", "1")), text);
    const when = new Date(at).toLocaleString("hi", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    assert.ok(text.includes(when), `date ${when} in: ${text}`);
  } finally { app.close(); }
});

test("in French, a login history that fails to load says so in French", async () => {
  const app = await bootIn("fr", { "/loginLog": { status: 500, body: { ok: false, error: "boom" } } });
  try {
    const fr = app.w.eval("LOCALES.fr");
    app.w.eval('inputEl.value = "/security"; sendMessage()');
    await app.advance(500);
    const text = [...app.w.document.querySelectorAll("#messages .message.system")].pop().textContent;
    assert.ok(text.startsWith(fr["security.load-failed"].replace("{error}", "")), text);
  } finally { app.close(); }
});
