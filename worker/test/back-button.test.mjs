import { test } from "node:test";
import assert from "node:assert/strict";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// Chrome skips history entries a page adds without a touch, so an app that
// re-arms its back guard inside popstate is left on the very next Back.
// (Reproduced in a real browser, 2026-12-25.) The guards must be laid down
// during a touch, and popstate must not add any while some are left.

async function boot() {
  const app = await loadVoiceApp({ device: "android", inputMode: "auto", storage: { whoszoo_welcomed: "1" } });
  const w = app.w;
  app.asked = 0;
  app.answer = false;
  w.confirm = () => { app.asked++; return app.answer; };
  app.pushes = 0;
  const push = w.history.pushState.bind(w.history);
  w.history.pushState = (...a) => { app.pushes++; push(...a); };
  app.tap = () => w.document.getElementById("messages").dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const move = async (n) => { w.history.go(n); await app.advance(200); };
  app.back = () => move(-1);
  app.forward = () => move(1);
  app.guards = () => w.history.state?.guard || 0;
  return app;
}

test("after one touch, Back closes windows and then asks, again and again, without adding history", async () => {
  const app = await boot();
  try {
    app.tap();
    app.w.eval('openNotes("people.md")');
    await app.advance(500);
    assert.ok(!app.w.document.getElementById("notes-view").classList.contains("hidden"));
    app.pushes = 0;
    await app.back();
    assert.ok(app.w.document.getElementById("notes-view").classList.contains("hidden"), "the first Back closes My notes");
    assert.equal(app.asked, 0);
    for (let i = 1; i <= 4; i++) { await app.back(); assert.equal(app.asked, i); }
    assert.equal(app.pushes, 0, "nothing added without a touch");
    assert.ok(app.guards() > 0, "still guarded");
    app.tap();
    assert.ok(app.guards() >= 8, "a touch tops the guards up");
  } finally { app.close(); }
});

test("choosing to sign out lets the next Back leave, and a touch after signing in guards again", async () => {
  const app = await boot();
  try {
    app.tap();
    app.answer = true;
    await app.back();
    assert.equal(app.w.eval("session"), null);
    assert.equal(app.guards(), 0, "back at the entry the app was opened on");
    app.tap();
    assert.ok(app.guards() >= 8);
  } finally { app.close(); }
});

test("the browser's Forward button does not ask to sign out", async () => {
  const app = await boot();
  try {
    app.tap();
    await app.back();
    assert.equal(app.asked, 1);
    await app.forward();
    assert.equal(app.asked, 1);
  } finally { app.close(); }
});

const shown = (app, id) => !app.w.document.getElementById(id).classList.contains("hidden");

test("Back closes whichever window is open, like its own Cancel or Close button, without asking or adding history", async () => {
  const app = await boot();
  const reveal = (id) => app.w.document.getElementById(id).classList.remove("hidden");
  try {
    app.tap();
    app.pushes = 0;
    for (const id of ["access-key-gate-modal", "export-zip-modal", "reset-modal", "export-modal", "archive-modal", "deep-modal", "compact-modal"]) {
      reveal(id);
      await app.back();
      assert.ok(!shown(app, id), id);
    }
    assert.equal(app.pushes, 0, "closing by Back lays down no history");
    app.tap();
    reveal("import-modal");
    app.w.eval('importPhase1.classList.add("hidden"); importPhase2.classList.remove("hidden")');
    await app.back();
    assert.ok(shown(app, "import-modal"), "the import's second page goes back to its first");
    await app.back();
    assert.ok(!shown(app, "import-modal"));
    assert.equal(app.asked, 0);
    await app.back();
    assert.equal(app.asked, 1, "nothing left open: ask");
  } finally { app.close(); }
});

test("Back steps out of Settings and the menu one page at a time", async () => {
  const app = await boot();
  try {
    app.w.eval("show(settingsScreen); showSettingsPanel()");
    app.w.document.getElementById("panel-change-passphrase").click();
    await app.back();
    assert.ok(!shown(app, "panel-change-passphrase-form") && shown(app, "panel-main"));
    await app.back();
    assert.ok(shown(app, "chat-screen") && !shown(app, "settings-panel"));
    app.w.document.getElementById("menu-btn").click();
    app.w.document.querySelector("#app-menu [data-menu-page]").click();
    await app.back();
    assert.ok(shown(app, "app-menu") && !app.w.document.querySelector('#app-menu [data-page="main"]').classList.contains("hidden"));
    await app.back();
    assert.ok(!shown(app, "app-menu"));
    assert.equal(app.asked, 0);
  } finally { app.close(); }
});

test("Back cancels an untouched save, but never throws away typing", async () => {
  const app = await boot();
  const open = () => { app.w.eval('pendingWrite = { action: "insertSection", filename: "fragments.md", section: "## Quotes\\nRise.", summary: "s" }; showPreview(pendingWrite)'); };
  try {
    app.tap();
    open();
    await app.back();
    assert.ok(!shown(app, "preview-overlay"));
    assert.equal(app.w.eval("pendingWrite"), null);
    open();
    const ta = app.w.document.querySelector("#preview-content textarea");
    ta.value += " And shine.";
    ta.dispatchEvent(new app.w.Event("input", { bubbles: true }));
    await app.back();
    assert.ok(shown(app, "preview-overlay"));
    assert.match(app.w.document.querySelector("#preview-content textarea").value, /And shine/);
    assert.match(app.w.document.getElementById("toast").textContent, /Save or Cancel/);
    app.w.document.getElementById("preview-reject").click();
    open();
    await app.back();
    assert.ok(!shown(app, "preview-overlay"), "the next save starts untouched");
    assert.equal(app.asked, 0);
  } finally { app.close(); }
});

test("Back leaves voice, and a journal with recordings still asks first", async () => {
  const app = await boot();
  try {
    app.tap();
    app.w.eval("enterConvMode()");
    await app.back();
    assert.equal(app.w.eval("convMode"), false);
    app.w.eval('enterConvMode(); setJournalMode(true); journalChunks.push("Nine whales.")');
    await app.back();
    assert.ok(shown(app, "journal-exit-dialog"));
    await app.back();
    assert.ok(!shown(app, "journal-exit-dialog"));
    assert.equal(app.w.eval("convMode && journalChunks.length"), 1, "Back on the warning keeps the journal");
    assert.equal(app.asked, 0);
  } finally { app.close(); }
});

test("the lock leaves no window open over the lock screen", async () => {
  const app = await boot();
  const d = app.w.document;
  try {
    const windows = [...d.querySelectorAll("body > div.hidden:not(.screen):not(#toast)")].map((el) => el.id);
    for (const id of ["compact-modal", "deep-modal", "archive-modal", "import-modal", "notes-view"]) assert.ok(windows.includes(id), id);
    for (const id of windows) d.getElementById(id).classList.remove("hidden");
    app.w.eval("lockApp()");
    assert.deepEqual(windows.filter((id) => shown(app, id)), []);
  } finally { app.close(); }
});

// A restore whose requests answer only when told to.
async function restoring() {
  const app = await boot();
  app.sent = [];
  app.w.eval(`window.__held = []; window.__sent = [];
    api = (path) => { __sent.push(path); return new Promise((ok) => __held.push(() => ok({ ok: true, json: async () => ({ ok: true }) }))); };
    startSession = () => {};
    importModal.classList.remove("hidden"); importPhase1.classList.add("hidden"); importPhase2.classList.remove("hidden");
    importPendingPayload = { files: { "people.md": "a", "loops.md": "b" }, photos: { "person-dana-1.jpg": "AA" } };
    importModalConfirmBtn.disabled = false; importModalConfirmBtn.click();`);
  app.finish = async () => { for (let i = 0; i < 5; i++) { app.w.eval("__held.splice(0).forEach((f) => f())"); await app.advance(100); } };
  app.photosSent = () => app.w.__sent.filter((p) => p === "/uploadPhoto").length;
  return app;
}

test("Back waits while a backup is being restored, and the photos still come back", async () => {
  const app = await restoring();
  try {
    await app.back();
    assert.ok(shown(app, "import-modal"));
    assert.match(app.w.document.getElementById("toast").textContent, /Still working/);
    await app.finish();
    assert.equal(app.photosSent(), 1);
    assert.ok(!shown(app, "import-modal"));
    await app.back();
    assert.equal(app.asked, 1, "Back works again afterwards");
  } finally { app.close(); }
});

test("tapping Cancel during a restore does not lose the photos", async () => {
  const app = await restoring();
  try {
    app.w.document.getElementById("import-modal-cancel2").click();
    await app.finish();
    assert.equal(app.photosSent(), 1);
  } finally { app.close(); }
});

test("the app does not lock itself in the middle of a restore, only after it", async () => {
  const app = await restoring();
  try {
    app.w.eval("inactivityMs = 1000");
    await app.advance(130000);
    assert.ok(app.w.eval("session"), "still signed in while working");
    await app.finish();
    await app.advance(130000);
    assert.equal(app.w.eval("session"), null);
  } finally { app.close(); }
});
