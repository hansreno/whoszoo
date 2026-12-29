import { test } from "node:test";
import assert from "node:assert/strict";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// A phone can keep an old copy of the app open for weeks: locking and
// unlocking never reloads the page. The app now asks the worker which version
// it is and offers a refresh. It never refreshes by itself.

const NEWER = "99.0.0";
const MIN = 60000;

async function boot({ version = NEWER, status = 200, storage = {} } = {}) {
  const responses = {
    "/healthz": { status: 200, body: { ok: true, files: [], totalBytes: 1000, archiveBytes: 0, deepRecordCount: 0 } },
    "/loginLog": { status: 200, body: { ok: true, logins: [] } },
    "/diagnostics": { status: 200, body: { ok: false } },
    "/version": { status, body: { ok: true, version } },
  };
  const app = await loadVoiceApp({ device: "android", inputMode: "auto", storage: { whoszoo_welcomed: "1", whoszoo_timeout: "0", ...storage }, fakes: { responses } });
  app.w.eval("window.__reloads = 0; reloadPage = () => { window.__reloads++; }; show(chatScreen);");
  return app;
}
const start = async (app) => { app.w.eval("startSession(true)"); await app.advance(3000); };
const back = async (app) => { await app.setVisibility("hidden"); await app.setVisibility("visible"); await app.advance(1000); };
const banner = (app) => app.w.document.querySelector(".update-banner");
const checks = (app) => app.trace.filter((e) => e.path === "/version").length;
const setAnswer = (app, version) => { app.ctl.cfg.responses["/version"] = { status: 200, body: { ok: true, version } }; };

test("a newer version shows the message, and only a tap refreshes", async () => {
  const app = await boot();
  try {
    await start(app);
    assert.ok(banner(app), "message shown");
    assert.equal(app.w.__reloads, 0, "never by itself");
    app.w.eval('inputEl.value = "half a thought"');
    banner(app).querySelector(".install-banner-btn").click();
    assert.equal(app.w.__reloads, 1);
    app.w.eval('inputEl.value = ""; restoreUnsentText();'); // what the fresh page does
    assert.equal(app.w.eval("inputEl.value"), "half a thought", "the half-typed message survives");
    app.w.eval('inputEl.value = ""; restoreUnsentText();');
    assert.equal(app.w.eval("inputEl.value"), "", "restored once only");
  } finally { app.close(); }
});

test("the same or an older version, or a failed check, shows nothing", async () => {
  for (const opts of [{ version: "same" }, { version: "1.0.0" }, { version: null }, { status: 500 }]) {
    const app = await boot(opts);
    try {
      if (opts.version === "same") setAnswer(app, app.w.eval("APP_VERSION"));
      await start(app);
      assert.equal(banner(app), null, JSON.stringify(opts));
    } finally { app.close(); }
  }
});

test("versions compare as numbers", async () => {
  const app = await boot();
  try {
    const newer = (a, b) => app.w.eval(`isNewerVersion("${a}", "${b}")`);
    assert.equal(newer("1.9.10", "1.9.9"), true);
    assert.equal(newer("1.10.0", "1.9.31"), true);
    assert.equal(newer("1.9.9", "1.9.10"), false);
    assert.equal(newer("1.9.9", "1.9.9"), false);
  } finally { app.close(); }
});

test("a page left open finds the update when the owner comes back to it", async () => {
  const app = await boot();
  try {
    setAnswer(app, app.w.eval("APP_VERSION"));
    await start(app);
    setAnswer(app, NEWER);
    const n = checks(app);
    await back(app);
    assert.equal(checks(app), n, "not on every switch: at most every 10 minutes");
    await app.advance(11 * MIN);
    await back(app);
    assert.equal(checks(app), n + 1);
    assert.ok(banner(app));
  } finally { app.close(); }
});

test("unlocking a page that was left open checks too", async () => {
  const app = await boot();
  try {
    app.w.eval('messages.push({ role: "user", content: "hi" }); lockApp();');
    await app.advance(11 * MIN);
    app.w.eval('loginPassphraseEl.value = "a long passphrase"; loginBtn.click();');
    await app.advance(2000);
    assert.equal(app.w.eval("messages.length"), 1, "the resume path, not a new session");
    assert.ok(banner(app));
  } finally { app.close(); }
});

test("the ✕ hides it for a day", async () => {
  const app = await boot();
  try {
    await start(app);
    banner(app).querySelector(".install-banner-dismiss").click();
    assert.equal(banner(app), null);
    await app.advance(11 * MIN);
    await back(app);
    assert.equal(banner(app), null);
    app.w.eval("_updateDismissedAt -= 25 * 3600000");
    await app.advance(11 * MIN);
    await back(app);
    assert.ok(banner(app));
  } finally { app.close(); }
});

test("if refreshing did not help, it does not ask again for that version", async () => {
  const app = await boot();
  try {
    await start(app);
    banner(app).querySelector(".install-banner-btn").click();
    banner(app).remove();
    app.w.eval("_updateBannerEl = null"); // the page came back, still old
    await start(app);
    assert.equal(banner(app), null);
    setAnswer(app, "99.0.1");
    await start(app);
    assert.ok(banner(app), "a later version may ask");
  } finally { app.close(); }
});

test("Refresh waits while something is still running", async () => {
  const app = await boot();
  try {
    await start(app);
    app.w.eval("_busy = 1");
    banner(app).querySelector(".install-banner-btn").click();
    assert.equal(app.w.__reloads, 0);
    app.w.eval('_busy = 0; stopBtn.classList.remove("hidden")'); // a reply is streaming
    banner(app).querySelector(".install-banner-btn").click();
    assert.equal(app.w.__reloads, 0);
  } finally { app.close(); }
});

test("Refresh never drops a photo or file that was not sent yet", async () => {
  const app = await boot();
  try {
    await start(app);
    app.w.eval('pendingAttachments = [{ type: "text", text: "x", name: "a.txt" }]');
    banner(app).querySelector(".install-banner-btn").click();
    assert.equal(app.w.__reloads, 0);
    assert.equal(app.w.document.getElementById("toast").textContent, app.w.eval('t("update.attached")'));
    app.w.eval("pendingAttachments = []");
    banner(app).querySelector(".install-banner-btn").click();
    assert.equal(app.w.__reloads, 1);
  } finally { app.close(); }
});

test("the install offer gives way to the update message", async () => {
  const app = await boot();
  try {
    await start(app);
    app.w.eval(`_installHeld = false; const e = new Event("beforeinstallprompt"); e.prompt = () => {}; e.userChoice = Promise.resolve({}); window.dispatchEvent(e); showInstallBanner();`);
    assert.equal(app.w.document.querySelectorAll(".install-banner").length, 1);
    assert.ok(banner(app));
  } finally { app.close(); }
});

test("the message exists in every language", async () => {
  const app = await boot();
  try {
    const L = app.w.eval("LOCALES");
    for (const key of ["update.ready", "update.btn", "update.attached"]) {
      const all = ["en", "es", "fr", "hi"].map((l) => L[l][key]);
      assert.ok(all.every(Boolean), key);
      assert.equal(new Set(all).size, 4, key);
    }
  } finally { app.close(); }
});
