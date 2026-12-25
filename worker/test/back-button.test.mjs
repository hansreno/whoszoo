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
