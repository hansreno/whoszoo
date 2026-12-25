import { test } from "node:test";
import assert from "node:assert/strict";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// My notes (☰, Hans's pick 2026-12-24): four tabs and one search over
// everything saved, shown as written. No record needs any particular layout.

// The harness clock always starts on 2026-10-23.
const day = (n) => { const d = new Date(2026, 9, 23, 12); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
const FILES = {
  "people.md": "# people.md\nAbout people\n\n---\n\n## Terry Weller\n– Tags: family, radio\n\n### Summary\nYour brother. Fixes old radios.\n\n## Ana Winslow\n– Tags: Family\n– Photo: person-ana-winslow-1.jpg\n\n### Summary\nYour niece.\n\n## Élodie Marsh\nLeads the choir\n",
  "fragments.md": "## Wifi\nNetwork: Pinecone\n\n## Favorite Quotes\n– Tags: wisdom\n\n### Early bird\n– Quote: \"Rise.\"\n\n## Code\n```\n## not a record\n```\nafter <b>bold</b>\n",
  "loops.md": `## 2026-01-01 – Old invoice\n– Status: Closed\n\n## 2026-01-02 – Someday\n– Status: Open\n\n## 2026-01-03 – Fence\n– Due: ${day(5)}\n– [x] posts\n– [ ] paint\n\n## 2026-01-04 – Call Ann\n– Due: ${day(-2)}\n`,
  "reflections.md": "## Alaska Cruise\nCabin 812\n\n### Juneau\nNine whales\n\n## 2026-02-01 – Snow\nQuiet street\n\n## 2026-03-01 09:15 – Walk\nThe ridge\n",
};

async function boot({ lang = "en", files = FILES } = {}) {
  const responses = {
    "/healthz": { status: 200, body: { ok: true, files: [], totalBytes: 1000, archiveBytes: 0, deepRecordCount: 0 } },
    "/loginLog": { status: 200, body: { ok: true, logins: [] } },
    "/diagnostics": { status: 200, body: { ok: false } },
  };
  for (const [name, body] of Object.entries(files)) responses[`/getMemoryFile?filename=${name}`] = { status: 200, body, type: "text/plain" };
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_lang: lang, whoszoo_welcomed: "1" }, fakes: { responses } });
  app.w.eval("show(chatScreen); startSession(true)");
  await app.advance(3000);
  return app;
}
const $ = (app, id) => app.w.document.getElementById(id);
const view = (app) => $(app, "notes-view");
const isOpen = (app) => !view(app).classList.contains("hidden");
async function openFrom(app, label) {
  $(app, "menu-btn").click();
  [...$(app, "app-menu").querySelectorAll("button")].find((b) => b.textContent.includes(label)).click();
  await app.advance(1000);
}
const tab = (app, name) => [...view(app).querySelectorAll('[role="tab"]')].find((b) => b.textContent === name).click();
const titles = (app) => [...view(app).querySelectorAll(".note-title")].map((e) => e.textContent);
const tap = (app, title) => [...view(app).querySelectorAll(".note-row")].find((r) => r.querySelector(".note-title").textContent === title).click();
const search = (app, q) => { const i = $(app, "notes-search"); i.value = q; i.dispatchEvent(new app.w.Event("input", { bubbles: true })); };
const detail = (app) => $(app, "notes-detail");
const hidden = (el) => el.classList.contains("hidden");

test("My notes opens on People, A to Z, with a line about each", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    assert.ok(isOpen(app));
    assert.deepEqual([...view(app).querySelectorAll('[role="tab"]')].map((b) => b.textContent), ["People", "Fragments", "Loops", "Reflections"]);
    assert.equal(view(app).querySelector('[aria-selected="true"]').textContent, "People");
    assert.deepEqual(titles(app), ["Ana Winslow", "Élodie Marsh", "Terry Weller"]);
    const rows = [...view(app).querySelectorAll(".note-row")].map((r) => r.textContent);
    assert.match(rows[0], /Your niece\./);
    assert.match(rows[1], /Leads the choir/);
    assert.doesNotMatch(rows.join(" "), /Tags:|Photo:/);
    assert.notEqual(app.w.document.activeElement, $(app, "notes-search"), "no keyboard on open");
    $(app, "notes-close").click();
    assert.ok(!isOpen(app));
  } finally { app.close(); }
});

test("browsing and searching only read the memory files, so they cost nothing", async () => {
  const app = await boot();
  try {
    app.w.eval("window.__paths = []; { const real = api; api = (p, ...r) => { window.__paths.push(p.split('?')[0]); return real(p, ...r); }; }");
    await openFrom(app, "My notes");
    search(app, "whales");
    tap(app, "Alaska Cruise");
    await app.advance(500);
    assert.deepEqual([...new Set(app.w.__paths)].filter((p) => !p.startsWith("/photo/")), ["/getMemoryFile"]);
  } finally { app.close(); }
});

test("fragments show as written, newest first, and code is not mistaken for a record or HTML", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    tab(app, "Fragments");
    assert.deepEqual(titles(app), ["Code", "Favorite Quotes", "Wifi"]);
    const list = $(app, "notes-list");
    assert.match(list.textContent, /Network: Pinecone/);
    assert.match(list.textContent, /– Quote: "Rise\."/);
    assert.match(list.textContent, /after <b>bold<\/b>/);
    assert.equal(list.querySelector(".note-text b"), null);
  } finally { app.close(); }
});

test("Open loops goes straight to loops: soonest due first, closed last", async () => {
  const app = await boot();
  try {
    await openFrom(app, "Open loops");
    assert.equal(view(app).querySelector('[aria-selected="true"]').textContent, "Loops");
    assert.deepEqual(titles(app), ["Call Ann", "Fence", "Someday", "Old invoice"]);
    const list = $(app, "notes-list");
    assert.match(list.textContent, /Overdue/);
    assert.match(list.textContent, /1 of 2 done/);
    assert.equal(list.querySelector(".note-group").textContent, "Closed");
  } finally { app.close(); }
});

test("reflections are newest first and need no date", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    tab(app, "Reflections");
    assert.deepEqual(titles(app), ["Walk", "Snow", "Alaska Cruise"]);
  } finally { app.close(); }
});

test("one search covers all four, ignoring accents and case", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    search(app, "elodie");
    assert.deepEqual(titles(app), ["Élodie Marsh"]);
    search(app, "THE");
    assert.deepEqual([...view(app).querySelectorAll(".note-group")].map((e) => e.textContent), ["People", "Reflections"]);
    search(app, "whales nine");
    assert.deepEqual(titles(app), ["Alaska Cruise"]);
    search(app, "zebra");
    assert.match($(app, "notes-list").textContent, /Nothing matches/);
    tab(app, "Loops");
    assert.equal($(app, "notes-search").value, "");
    assert.equal(titles(app).length, 4);
  } finally { app.close(); }
});

test("tag buttons come from the person's own tags, and only when there is a choice", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    const chips = () => [...$(app, "notes-tags").querySelectorAll("button")].map((b) => b.textContent);
    assert.deepEqual(chips(), ["All", "Family", "radio"]);
    $(app, "notes-tags").querySelectorAll("button")[1].click();
    assert.deepEqual(titles(app), ["Ana Winslow", "Terry Weller"]);
    tab(app, "Reflections");
    assert.deepEqual(chips(), []);
  } finally { app.close(); }
});

test("a long note opens to its own page with its headings; back returns to the list", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    tab(app, "Reflections");
    tap(app, "Alaska Cruise");
    assert.ok(!hidden(detail(app)));
    assert.equal(detail(app).querySelector("h2").textContent, "Alaska Cruise");
    assert.equal(detail(app).querySelector("h3").textContent, "Juneau");
    assert.match(detail(app).textContent, /Cabin 812[\s\S]*Nine whales/);
    $(app, "notes-back").click();
    assert.ok(hidden(detail(app)));
    assert.deepEqual(titles(app), ["Walk", "Snow", "Alaska Cruise"]);
  } finally { app.close(); }
});

test("Edit opens the usual window, and the note is refreshed when it closes", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    tab(app, "Fragments");
    tap(app, "Wifi");
    app.w.eval("window.__edit = []; showEditModal = (...a) => { window.__edit.push(a.slice(0, 2)); editModal.classList.remove('hidden'); };");
    $(app, "notes-edit").click();
    await app.advance(500);
    assert.equal(JSON.stringify(app.w.__edit), JSON.stringify([["Wifi", "fragments.md"]]));
    const fragmentsNow = (text) => app.w.eval(`{ const real = api; api = async (p, ...r) => p === "/getMemoryFile?filename=fragments.md" ? { ok: true, status: 200, text: async () => ${JSON.stringify(text)} } : real(p, ...r); }`);
    fragmentsNow("## Wifi\nNetwork: Oak\n");
    app.w.eval("closeEditModal()");
    await app.advance(1000);
    assert.match(detail(app).textContent, /Network: Oak/);
    fragmentsNow("## Other\nx\n");
    app.w.eval("closeEditModal()");
    await app.advance(1000);
    assert.ok(hidden(detail(app)), "a deleted or renamed note goes back to the list");
    assert.deepEqual(titles(app), ["Other"]);
  } finally { app.close(); }
});

test("Edit asks for the right one when titles differ only by case, accents or punctuation", async () => {
  // The worker matches titles with normKey(), so these are the same name to it.
  const app = await boot({ files: { ...FILES, "people.md": "# José\nintro\n\n## Jose\none\n\n## José\ntwo\n\n## Dana Lee\nthree\n\n## मीना\nfour\n\n## रवि\nfive\n" } });
  try {
    app.w.eval("window.__edit = []; showEditModal = (...a) => { window.__edit.push([a[0], a[4]]); }; window.__urls = []; { const real = api; api = async (p, ...r) => { if (!p.includes('&section=')) return real(p, ...r); window.__urls.push(p); return { ok: true, status: 200, text: async () => 'x' }; }; }");
    await openFrom(app, "My notes");
    for (const title of ["Jose", "José", "Dana Lee", "मीना", "रवि"]) {
      tap(app, title);
      $(app, "notes-edit").click();
      await app.advance(100);
      $(app, "notes-back").click();
    }
    assert.equal(JSON.stringify(app.w.__edit), JSON.stringify([["Jose", 1], ["José", 2], ["Dana Lee", null], ["मीना", null], ["रवि", null]]));
    assert.deepEqual([...app.w.__urls].map((u) => new URL(u, "https://x").searchParams.get("occurrenceIndex")), ["1", "2", null, null, null]);
  } finally { app.close(); }
});

test("back closes the edit and delete windows, and never throws away typing", async () => {
  const app = await boot();
  try {
    let asked = 0;
    app.w.confirm = () => { asked++; return false; };
    const back = () => app.w.dispatchEvent(new app.w.Event("popstate"));
    await openFrom(app, "My notes");
    tap(app, "Terry Weller");
    app.w.eval("_sha256Hex = async () => 'h'; showEditModal('Terry Weller', 'people.md', '## Terry Weller\\r\\nhi')");
    await app.advance(100);
    $(app, "edit-modal-ta").value += " more";
    back();
    assert.ok(!hidden($(app, "edit-modal")), "unsaved typing keeps the window open");
    app.w.eval("editModalTa.value = editModalTa.dataset.originalContent"); // the box turns \r\n into \n
    back();
    assert.ok(hidden($(app, "edit-modal")));
    assert.ok(!hidden(detail(app)), "the note is still open underneath");
    app.w.eval("deleteModal.classList.remove('hidden')");
    back();
    assert.ok(hidden($(app, "delete-modal")));
    assert.ok(!hidden(detail(app)));
    assert.equal(asked, 0);
  } finally { app.close(); }
});

test("Ask about this returns to the chat with the question started, keeping what was typed", async () => {
  const app = await boot();
  try {
    $(app, "input").value = "half typed";
    await openFrom(app, "My notes");
    tap(app, "Terry Weller");
    $(app, "notes-ask").click();
    assert.ok(!isOpen(app));
    assert.equal($(app, "input").value, "About Terry Weller: half typed");
    assert.equal(app.w.document.activeElement, $(app, "input"));
  } finally { app.close(); }
});

test("Escape and the phone's back button step back one page at a time, without signing out", async () => {
  const app = await boot();
  try {
    let asked = 0;
    app.w.confirm = () => { asked++; return false; };
    const esc = () => app.w.document.dispatchEvent(new app.w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    const back = () => app.w.dispatchEvent(new app.w.Event("popstate"));
    for (const go of [esc, back]) {
      await openFrom(app, "My notes");
      tap(app, "Terry Weller");
      go();
      assert.ok(isOpen(app));
      assert.ok(hidden(detail(app)));
      go();
      assert.ok(!isOpen(app));
    }
    assert.equal(asked, 0);
    back();
    assert.equal(asked, 1, "back from the chat still asks");
  } finally { app.close(); }
});

test("the lock closes it and leaves no note text behind", async () => {
  const app = await boot();
  try {
    await openFrom(app, "My notes");
    tap(app, "Terry Weller");
    app.w.eval("lockApp()");
    assert.ok(!isOpen(app));
    assert.doesNotMatch(view(app).textContent, /Weller|radios/);
  } finally { app.close(); }
});

test("an empty tab says so; a failed load offers another try", async () => {
  const app = await boot({ files: { ...FILES, "people.md": "" } });
  try {
    await openFrom(app, "My notes");
    assert.match($(app, "notes-list").textContent, /Nothing here yet/);
    $(app, "notes-close").click();
    app.w.eval("window.__realApi = api; api = async () => { throw new TypeError('Failed to fetch'); };");
    await openFrom(app, "My notes");
    assert.match($(app, "notes-list").textContent, /Couldn't load your notes/);
    assert.doesNotMatch($(app, "notes-list").textContent, /Failed to fetch/);
    app.w.eval("api = window.__realApi;");
    $(app, "notes-list").querySelector("button").click();
    await app.advance(1000);
    assert.match($(app, "notes-list").textContent, /Nothing here yet/);
  } finally { app.close(); }
});

test("it speaks the app's language", async () => {
  const app = await boot({ lang: "es" });
  try {
    const all = app.w.eval("LOCALES");
    const keys = Object.keys(all.en).filter((k) => k.startsWith("notes."));
    const slots = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.ok(keys.length >= 12);
    for (const lang of ["es", "fr", "hi"]) for (const k of keys) {
      assert.ok(all[lang][k], `${lang} ${k}`);
      assert.equal(slots(all[lang][k]), slots(all.en[k]), `${lang} ${k}`);
    }
    await openFrom(app, all.es["notes.title"]);
    assert.equal(view(app).querySelector('[role="tab"]').textContent, all.es["tidy.group-people"]);
    assert.equal($(app, "notes-search").placeholder, all.es["notes.search"]);
  } finally { app.close(); }
});

// 📦 (Hans, 2026-12-25): with the archive on, archived notes belong here too.
const ARCHIVED = {
  ...FILES,
  "archive_people.md": "## Bo Quill\nOld neighbour\n\n## Terry Weller\nAn older record\n",
  "archive_fragments.md": "## Old Wifi\nNetwork: Maple\n",
  "archive_loops.md": `## 2025-01-01 – Old roof\n– Due: ${day(-90)}\n`,
  "archive_reflections.md": "## 2025-05-05 – Harbour\nFog\n",
};
async function bootArchive(mode) {
  const app = await boot({ files: ARCHIVED });
  app.w.eval(`archiveMode = ${mode}; window.__paths = []; { const real = api; api = (p, ...r) => { window.__paths.push(p); return real(p, ...r); }; }`);
  return app;
}

test("with 📦 off archived notes are not read, and a search that finds nothing says so", async () => {
  const app = await bootArchive(0);
  try {
    await openFrom(app, "My notes");
    assert.deepEqual(titles(app), ["Ana Winslow", "Élodie Marsh", "Terry Weller"]);
    assert.ok(!app.w.__paths.some((p) => p.includes("archive")));
    search(app, "maple");
    assert.match($(app, "notes-list").textContent, /Nothing matches[\s\S]*Archived notes aren't included[\s\S]*📦/);
  } finally { app.close(); }
});

test("with 📦 on archived notes join the tabs and the search, each marked", async () => {
  const app = await bootArchive(1);
  try {
    await openFrom(app, "My notes");
    assert.deepEqual(titles(app), ["Ana Winslow", "Bo Quill", "Élodie Marsh", "Terry Weller", "Terry Weller"]);
    const marked = () => [...view(app).querySelectorAll(".note-row")].filter((r) => r.querySelector(".note-archived")).map((r) => r.querySelector(".note-title").textContent);
    assert.deepEqual(marked(), ["Bo Quill", "Terry Weller"]);
    assert.equal(view(app).querySelector(".note-archived").textContent, "📦 Archived");
    tab(app, "Fragments");
    assert.deepEqual(titles(app), ["Code", "Favorite Quotes", "Wifi", "Old Wifi"]);
    tab(app, "Loops");
    assert.deepEqual(titles(app), ["Call Ann", "Fence", "Someday", "Old roof", "Old invoice"]);
    tab(app, "Reflections");
    assert.deepEqual(titles(app), ["Walk", "Snow", "Harbour", "Alaska Cruise"]);
    search(app, "maple");
    assert.deepEqual(titles(app), ["Old Wifi"]);
    search(app, "zebra");
    assert.doesNotMatch($(app, "notes-list").textContent, /aren't included/);
    assert.ok(!app.w.__paths.some((p) => p.includes("deeparchive")), "the vault stays shut");
  } finally { app.close(); }
});

test("Edit opens the archived copy, and a refresh keeps the right one of two open", async () => {
  const app = await bootArchive(1);
  try {
    await openFrom(app, "My notes");
    app.w.eval("window.__edit = []; showEditModal = (...a) => { window.__edit.push([a[0], a[1], a[2], a[4]]); };");
    app.w.eval("{ const real = api; api = async (p, ...r) => p.includes('&section=') ? { ok: true, status: 200, text: async () => p } : real(p, ...r); }");
    const rows = [...view(app).querySelectorAll(".note-row")].filter((r) => r.querySelector(".note-title").textContent === "Terry Weller");
    for (const [row, file, text] of [[rows.find((r) => r.querySelector(".note-archived")), "archive_people.md", /older record/], [rows.find((r) => !r.querySelector(".note-archived")), "people.md", /Fixes old radios/]]) {
      row.click();
      assert.equal(/📦/.test(detail(app).textContent), file.startsWith("archive"));
      $(app, "notes-edit").click();
      await app.advance(100);
      const [title, f, content, nth] = app.w.__edit.pop();
      assert.deepEqual([title, f, nth], ["Terry Weller", file, null]);
      assert.ok(content.startsWith(`/getMemoryFile?filename=${file}&section=`), content);
      app.w.eval("refreshNotes()");
      await app.advance(1000);
      assert.match(detail(app).textContent, text);
      $(app, "notes-back").click();
    }
  } finally { app.close(); }
});
