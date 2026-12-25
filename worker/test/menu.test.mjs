import { test } from "node:test";
import assert from "node:assert/strict";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// The ☰ menu (Hans's picks, 2026-12-24): it takes ⚙'s place in the header and
// offers a short list, so nobody has to know the / commands. Every item runs
// the same command a user could type, except My notes and Open loops, which
// open the My notes screen (notes-view.test.mjs).

async function boot(lang = "en", extra = {}, record = true) {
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
  // Record what the menu runs instead of running it.
  if (record) app.w.eval("window.__sent = []; sendMessage = async (text, brief, silent) => { window.__sent.push(text); inputEl.value = ''; };");
  return app;
}
const $ = (app, id) => app.w.document.getElementById(id);
const menu = (app) => $(app, "app-menu");
const open = (app) => { $(app, "menu-btn").click(); return menu(app); };
const items = (app) => [...menu(app).querySelectorAll("button")].filter((b) => !b.closest(".hidden"));
const pick = (app, label) => {
  const b = items(app).find((x) => x.querySelector(".menu-label").textContent === label);
  assert.ok(b, `no "${label}" in: ${items(app).map((x) => x.textContent.trim()).join(" | ")}`);
  b.click();
};
const sent = (app) => [...app.w.__sent];

test("☰ opens the short list and closes again", async () => {
  const app = await boot();
  try {
    const btn = $(app, "menu-btn");
    assert.ok(menu(app).classList.contains("hidden"));
    assert.equal(btn.getAttribute("aria-expanded"), "false");
    assert.equal(btn.getAttribute("aria-label"), "Menu");
    open(app);
    assert.ok(!menu(app).classList.contains("hidden"));
    assert.equal(btn.getAttribute("aria-expanded"), "true");
    assert.deepEqual(items(app).map((b) => b.querySelector(".menu-label").textContent),
      ["My notes", "Open loops", "Journal", "Search the vault", "Clean up memory", "Send to my other device", "Settings", "Help"]);
    btn.click();
    assert.ok(menu(app).classList.contains("hidden"));
  } finally { app.close(); }
});

test("each item runs its command, closes the menu and keeps a half-typed message", async () => {
  const app = await boot();
  try {
    for (const [label, cmd] of [["Search the vault", "/recall"], ["Send to my other device", "/transfer"], ["Help", "/help"]]) {
      app.w.__sent.length = 0;
      $(app, "input").value = "half typed";
      open(app);
      pick(app, label);
      assert.deepEqual(sent(app), [cmd]);
      assert.equal($(app, "input").value, "half typed");
      assert.ok(menu(app).classList.contains("hidden"));
    }
  } finally { app.close(); }
});

test("Clean up memory opens a second list with costs marked, and goes back", async () => {
  const app = await boot();
  try {
    open(app);
    pick(app, "Clean up memory");
    assert.deepEqual(sent(app), []);
    const rows = items(app).map((b) => [b.querySelector(".menu-label").textContent, b.querySelector(".cmd-cost")?.textContent || ""]);
    assert.deepEqual(rows, [["Clean up memory", ""], ["Check for problems", ""], ["Move old records to the archive", "¢"], ["Shorten long records", "¢"], ["Move old records to the vault", "¢"]]);
    assert.match(menu(app).textContent, /¢ costs a few cents at most/);
    items(app)[0].click(); // back
    assert.equal(items(app)[0].querySelector(".menu-label").textContent, "My notes");
    for (const [label, cmd] of [["Check for problems", "/audit"], ["Move old records to the archive", "/archive-review"], ["Shorten long records", "/compact-review"], ["Move old records to the vault", "/deep-review"]]) {
      app.w.__sent.length = 0;
      if (menu(app).classList.contains("hidden")) open(app);
      pick(app, "Clean up memory");
      pick(app, label);
      assert.deepEqual(sent(app), [cmd]);
    }
    open(app); // always reopens on the first list
    assert.equal(items(app)[0].querySelector(".menu-label").textContent, "My notes");
  } finally { app.close(); }
});

test("Journal: write an entry prepares the command, past entries lists them", async () => {
  const app = await boot();
  try {
    open(app); pick(app, "Journal"); pick(app, "Write an entry");
    assert.deepEqual(sent(app), []);
    assert.equal($(app, "input").value, "/journal ");
    assert.equal(app.w.document.activeElement, $(app, "input"));
    $(app, "input").value = "lunch with Ann";
    open(app); pick(app, "Journal"); pick(app, "Write an entry");
    assert.equal($(app, "input").value, "/journal lunch with Ann");
    open(app); pick(app, "Journal"); pick(app, "Write an entry");
    assert.equal($(app, "input").value, "/journal lunch with Ann", "not doubled");
    open(app); pick(app, "Journal"); pick(app, "Past entries");
    assert.deepEqual(sent(app), ["/browse reflections"]);
  } finally { app.close(); }
});

test("Escape, a tap outside and the lock all close the menu", async () => {
  const app = await boot();
  try {
    const { document, Event, KeyboardEvent } = app.w;
    open(app);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    assert.ok(menu(app).classList.contains("hidden"));
    assert.equal(document.activeElement, $(app, "menu-btn"));
    open(app);
    $(app, "messages").dispatchEvent(new Event("pointerdown", { bubbles: true }));
    assert.ok(menu(app).classList.contains("hidden"));
    open(app);
    app.w.eval("lockApp()");
    assert.ok(menu(app).classList.contains("hidden"));
  } finally { app.close(); }
});

test("Settings opens from the menu", async () => {
  const app = await boot();
  try {
    open(app); pick(app, "Settings");
    assert.ok(!$(app, "settings-panel").classList.contains("hidden"));
    assert.ok(menu(app).classList.contains("hidden"));
  } finally { app.close(); }
});

test("the menu is in the app language, with every key in every locale", async () => {
  const app = await boot("es");
  try {
    const all = app.w.eval("LOCALES");
    const keys = Object.keys(all.en).filter((k) => k.startsWith("menu."));
    assert.ok(keys.length >= 14);
    for (const lang of ["es", "fr", "hi"]) for (const k of keys) assert.ok(all[lang][k], `${lang} ${k}`);
    open(app);
    assert.equal(items(app)[0].querySelector(".menu-label").textContent, all.es["notes.title"]);
  } finally { app.close(); }
});

test("/browse open loops leaves out closed and resolved ones", async () => {
  const titles = ["2026-01-02 – Fix the fence", "2026-01-03 – Old invoice", "2026-01-04 – Call Ann", "2026-01-05 – Done deal"];
  const md = `## ${titles[0]}\n– Status: Open\n\n## ${titles[1]}\n– Status: Closed\n\n## ${titles[2]}\n– [ ] call\n\n## ${titles[3]}\n- Status: resolved\n`;
  const app = await boot("en", {
    "/getMemoryFile?filename=loops.md": { status: 200, body: md, type: "text/plain" },
    "/browseFile?filename=loops.md": { status: 200, body: { ok: true, sections: titles.map((title) => ({ title, tokLabel: "~10 tok" })) } },
  }, false);
  try {
    app.w.eval('sendMessage("/browse open loops")');
    await app.advance(1000);
    const names = [...app.w.document.querySelectorAll(".browse-item-name")].map((e) => e.textContent).sort();
    assert.deepEqual(names, [titles[0], titles[2]]);
    assert.match($(app, "messages").textContent, /Open loops — 2/);
  } finally { app.close(); }
});

test("a paid review can't be started twice while it is still working", async () => {
  const app = await boot("en", {}, false);
  try {
    app.w.eval(`
      window.__calls = []; window.__finish = [];
      const realApi = api;
      api = (path, ...rest) => {
        if (!path.startsWith("/analyze")) return realApi(path, ...rest);
        window.__calls.push(path);
        return new Promise((resolve) => window.__finish.push(() => resolve({ ok: true, json: async () => ({ ok: true, candidates: [] }) })));
      };`);
    const run = (label) => { open(app); pick(app, "Clean up memory"); pick(app, label); };
    for (const [label, path] of [["Move old records to the archive", "/analyzeArchive"], ["Shorten long records", "/analyzeCompact"], ["Move old records to the vault", "/analyzeDeep"]]) {
      app.w.__calls.length = 0; app.w.__finish.length = 0;
      run(label); run(label);
      await app.advance(200);
      assert.deepEqual([...app.w.__calls], [path], `${label}: second tap must not run`);
      assert.match($(app, "messages").lastElementChild.textContent, /Still working on that review/);
      app.w.__finish[0]();
      await app.advance(200);
      run(label);
      await app.advance(200);
      assert.equal(app.w.__calls.length, 2, `${label}: runs again once finished`);
      app.w.__finish[1]();
      await app.advance(200);
    }
  } finally { app.close(); }
});
