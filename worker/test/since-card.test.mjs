import { test } from "node:test";
import assert from "node:assert/strict";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// v1.9.16: opening the app shows ONE "Since last time" card instead of a pile
// of separate messages (last login, export warning, open loops, transfer,
// memory health), and at most one offer per visit.

const HOUR = 3600000;
const login = (method, hoursAgo, extra = {}) => ({ at: new Date(Date.now() - hoursAgo * HOUR).toISOString(), method, city: "Austin", region: "TX", country: "US", ua: "Desktop · Chrome", ...extra });
const TWO_LOGINS = [login("passphrase", 0), login("biometric", 20)];
const LOOPS = "## 2026-01-02 – Call the plumber\n– Status: open\n– Due: 2020-01-01\n\n## 2026-01-03 – Book flights\n– Status: open\n– [ ] pick dates\n";
const FULL_MEMORY = { ok: true, tokenBudget: { cap: 180000, used: 140000 }, archiveBudget: { tokens: 0 } };
const PEOPLE = "## Ann\n## Bob\n";

async function boot({ logins = TWO_LOGINS, loops = "", diagnostics = { ok: false }, people = PEOPLE, transfer, storage = { whoszoo_welcomed: "1" }, before = "", latencyMs = {} } = {}) {
  const responses = {
    "/healthz": { status: 200, body: { ok: true, files: [], totalBytes: 1000, archiveBytes: 0, deepRecordCount: 0 } },
    "/loginLog": { status: 200, body: { ok: true, logins } },
    "/diagnostics": { status: 200, body: diagnostics },
    "/getMemoryFile?filename=loops.md": { status: 200, body: loops, type: "text/plain" },
    "/getMemoryFile?filename=people.md": { status: 200, body: people, type: "text/plain" },
  };
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage, fakes: { responses, transferPending: transfer, latencyMs } });
  if (before) app.w.eval(before);
  app.w.eval("show(chatScreen); startSession(true)"); // as the unlock paths do
  await app.advance(3000);
  return app;
}

const doc = (app) => app.w.document;
const card = (app) => doc(app).getElementById("since-card");
const rows = (app) => [...(card(app)?.querySelectorAll(".since-row") || [])];
const rowKeys = (app) => rows(app).map((r) => r.dataset.row);
const startMessages = (app) => [...doc(app).querySelectorAll("#messages .message")];

test("a returning user sees one card, not a pile of messages", async () => {
  const app = await boot({ loops: LOOPS, diagnostics: FULL_MEMORY });
  try {
    assert.ok(card(app), "the Since last time card is shown");
    assert.deepEqual(rowKeys(app), ["login", "loops", "memory"]);
    assert.equal(startMessages(app).length, 0, `no separate messages, got: ${startMessages(app).map((e) => e.textContent).join(" | ")}`);
  } finally { app.close(); }
});

test("the card sits at the top of the chat", async () => {
  const app = await boot({ loops: LOOPS });
  try {
    assert.equal(doc(app).getElementById("messages").firstElementChild, card(app));
  } finally { app.close(); }
});

test("rows keep a fixed order whichever check answers first", async () => {
  // The login log answers last, yet its row still comes first.
  const app = await boot({ loops: LOOPS, diagnostics: FULL_MEMORY, latencyMs: { "/loginLog": 2000 } });
  try {
    assert.deepEqual(rowKeys(app), ["login", "loops", "memory"]);
  } finally { app.close(); }
});

test("the last-login row names when, where and on what", async () => {
  const app = await boot();
  try {
    const text = rows(app)[0].textContent;
    assert.match(text, /Previous login/); // not the login just made
    assert.match(text, /Austin, TX, US/);
    assert.match(text, /Desktop · Chrome/);
  } finally { app.close(); }
});

test("times under an hour are given in minutes", async () => {
  const app = await boot();
  try {
    const ago = (seconds) => app.w.eval(`_relativeTimeFrom(Date.now() - ${seconds * 1000})`);
    assert.equal(ago(-30), "just now"); // server clock slightly ahead
    assert.equal(ago(59), "just now");
    assert.equal(ago(60), "1 minute ago");
    assert.equal(ago(12 * 60 + 5), "12 minutes ago");
    assert.equal(ago(59 * 60 + 59), "59 minutes ago");
    assert.equal(ago(3600), "1 hour ago");
  } finally { app.close(); }
});

test("the last-login row's History button shows the full login history", async () => {
  const app = await boot();
  try {
    const btn = rows(app).find((r) => r.dataset.row === "login").querySelector(".since-history-btn");
    assert.equal(btn.textContent, app.w.eval('t("since.history")'));
    btn.click();
    await app.advance(500);
    const msgs = startMessages(app).map((m) => m.textContent);
    const log = msgs.find((m) => m.startsWith(app.w.eval('t("security.title")')));
    assert.ok(log, `login history shown, got: ${msgs.join(" | ")}`);
    assert.equal((log.match(/Austin, TX, US/g) || []).length, 2, "both logins listed");
  } finally { app.close(); }
});

test("an export since the last login goes first, marked as a warning", async () => {
  const app = await boot({ logins: [login("passphrase", 0), login("export", 2), login("biometric", 20)] });
  try {
    assert.deepEqual(rowKeys(app), ["alert", "login"]);
    const alert = rows(app)[0];
    assert.ok(alert.classList.contains("since-row-alert"));
    assert.match(alert.textContent, /change your passphrase/);
  } finally { app.close(); }
});

test("the export warning stays at the top after /cls; the other rows go", async () => {
  const app = await boot({ logins: [login("passphrase", 0), login("export", 2), login("biometric", 20)], loops: LOOPS });
  try {
    assert.deepEqual(rowKeys(app), ["alert", "login", "loops"]);
    app.w.eval('sendMessage("/cls", false, true)');
    await app.advance(500);
    assert.deepEqual(rowKeys(app), ["alert"]);
    assert.equal(doc(app).getElementById("messages").firstElementChild, card(app), "still at the top");
    assert.match(rows(app)[0].textContent, /change your passphrase/);
  } finally { app.close(); }
});

test("/cls with no export warning still clears the card", async () => {
  const app = await boot({ loops: LOOPS });
  try {
    app.w.eval('sendMessage("/cls", false, true)');
    await app.advance(500);
    assert.equal(card(app), null);
  } finally { app.close(); }
});

test("a warning dismissed with ✕ does not come back on /cls", async () => {
  const app = await boot({ logins: [login("passphrase", 0), login("export", 2), login("biometric", 20)] });
  try {
    card(app).querySelector(".since-dismiss").click();
    app.w.eval('sendMessage("/cls", false, true)');
    await app.advance(500);
    assert.equal(card(app), null);
  } finally { app.close(); }
});

test("nothing to report: no card at all", async () => {
  const app = await boot({ logins: [login("passphrase", 0)] });
  try {
    assert.equal(card(app), null);
  } finally { app.close(); }
});

test("loops row summarises and View opens the list", async () => {
  const app = await boot({ loops: LOOPS });
  try {
    const row = rows(app).find((r) => r.dataset.row === "loops");
    assert.match(row.textContent, /1 overdue/);
    assert.match(row.textContent, /1 with open tasks/);
    const list = row.querySelector(".since-loop-list");
    assert.ok(list.classList.contains("hidden"), "the list starts folded");
    row.querySelector(".since-view-btn").click();
    assert.ok(!list.classList.contains("hidden"));
    assert.match(list.textContent, /Call the plumber/);
  } finally { app.close(); }
});

test("memory row offers Tidy up, which runs the review", async () => {
  const app = await boot({ diagnostics: FULL_MEMORY, before: `window.__sent = []; sendMessage = (t) => { window.__sent.push(t); };` });
  try {
    const row = rows(app).find((r) => r.dataset.row === "memory");
    assert.match(row.textContent, /78%/);
    row.querySelector(".since-tidy-btn").click();
    assert.equal(app.w.eval("JSON.stringify(window.__sent)"), '["/archive-review"]');
  } finally { app.close(); }
});

test("a second tap on Tidy up does not run the review again", async () => {
  const app = await boot({ diagnostics: FULL_MEMORY, before: `window.__sent = []; sendMessage = (t) => { window.__sent.push(t); };` });
  try {
    const btn = rows(app).find((r) => r.dataset.row === "memory").querySelector(".since-tidy-btn");
    btn.click();
    btn.click();
    assert.equal(app.w.eval("window.__sent.length"), 1, "one review, one charge");
    assert.equal(btn.disabled, true);
  } finally { app.close(); }
});

test("first memory notice keeps the longer explanation, folded away", async () => {
  const app = await boot({ diagnostics: FULL_MEMORY });
  try {
    const row = rows(app).find((r) => r.dataset.row === "memory");
    const more = row.querySelector(".since-more");
    assert.ok(more, "the three-tier explanation is still there the first time");
    assert.ok(more.classList.contains("hidden"));
    assert.equal(app.w.localStorage.getItem("whoszoo_lifecycle_intro_seen"), "1");
  } finally { app.close(); }
});

test("a waiting transfer appears inside the card", async () => {
  const app = await boot({ transfer: { ok: true, pending: true, fromLabel: "computer", fromDeviceId: "other", sentAt: Date.now() - 60000 } });
  try {
    const t = doc(app).getElementById("transfer-card");
    assert.ok(t, "transfer card shown");
    assert.ok(card(app).contains(t), "inside the Since last time card");
    assert.deepEqual(rowKeys(app), ["login", "transfer"]);
  } finally { app.close(); }
});

test("Not now on the only row removes the whole card", async () => {
  const app = await boot({ logins: [login("passphrase", 0)], transfer: { ok: true, pending: true, fromLabel: "phone", fromDeviceId: "other", sentAt: Date.now() - 60000 } });
  try {
    doc(app).getElementById("transfer-not-now").click();
    assert.equal(card(app), null);
  } finally { app.close(); }
});

test("a transfer found later in the conversation is not hidden at the top", async () => {
  const app = await boot();
  try {
    app.w.eval(`messages = [{ role: "user", content: "hi" }, { role: "assistant", content: "hello" }]; appendMessage("user", "hi"); appendMessage("assistant", "hello");`);
    app.w.eval(`showTransferCard({ fromLabel: "phone", sentAt: Date.now() })`);
    const t = doc(app).getElementById("transfer-card");
    assert.ok(!card(app).contains(t));
    assert.equal(doc(app).getElementById("messages").lastElementChild, t);
  } finally { app.close(); }
});

test("✕ dismisses the card", async () => {
  const app = await boot({ loops: LOOPS });
  try {
    card(app).querySelector(".since-dismiss").click();
    assert.equal(card(app), null);
  } finally { app.close(); }
});

test("the card is never sent with /transfer", async () => {
  const app = await boot({ loops: LOOPS });
  try {
    const screen = app.w.eval("JSON.stringify(captureScreenTranscript())");
    assert.doesNotMatch(screen, /Previous login|overdue/);
  } finally { app.close(); }
});

test("Spanish: the card title is translated", async () => {
  const app = await boot({ storage: { whoszoo_welcomed: "1", whoszoo_lang: "es" } });
  try {
    assert.match(card(app).querySelector(".since-title").textContent, /Desde la última vez/);
  } finally { app.close(); }
});

// ---- One offer per visit: journal restore > welcome > fingerprint > install ----

const INSTALLABLE = `_installPromptEvent = { prompt() {}, userChoice: Promise.resolve({}) };`;
const BIO = `sessionStorage.setItem("whoszoo_offer_biometric", "1");`;
const JOURNAL = `sessionStorage.setItem(JOURNAL_DRAFT_KEY, JSON.stringify({ savedAt: Date.now() - 60000, chunks: ["went for a walk"] }));`;
const offers = (app) => ({
  journal: startMessages(app).some((m) => /journal session/i.test(m.textContent)),
  biometric: startMessages(app).some((m) => /fingerprint/i.test(m.textContent)),
  install: !!doc(app).querySelector(".install-banner"),
  welcome: !!doc(app).querySelector(".welcome-card"),
});

test("fingerprint and install both due: only fingerprint is offered", async () => {
  const app = await boot({ before: INSTALLABLE + BIO });
  try {
    assert.deepEqual(offers(app), { journal: false, biometric: true, install: false, welcome: false });
  } finally { app.close(); }
});

test("an interrupted journal wins over every other offer", async () => {
  const app = await boot({ before: INSTALLABLE + BIO + JOURNAL });
  try {
    assert.deepEqual(offers(app), { journal: true, biometric: false, install: false, welcome: false });
  } finally { app.close(); }
});

test("install is offered when nothing else is", async () => {
  const app = await boot({ before: INSTALLABLE });
  try {
    assert.equal(offers(app).install, true);
  } finally { app.close(); }
});

test("an install prompt arriving later does not add a second offer", async () => {
  const app = await boot({ before: BIO });
  try {
    app.w.eval(`const e = new Event("beforeinstallprompt"); e.prompt = () => {}; e.userChoice = Promise.resolve({}); window.dispatchEvent(e);`);
    assert.deepEqual(offers(app), { journal: false, biometric: true, install: false, welcome: false });
  } finally { app.close(); }
});

test("a new user sees only the welcome card", async () => {
  const app = await boot({ storage: {}, people: "", logins: [login("setup", 0)], before: INSTALLABLE + BIO });
  try {
    assert.deepEqual(offers(app), { journal: false, biometric: false, install: false, welcome: true });
    assert.equal(card(app), null);
  } finally { app.close(); }
});

test("an interrupted journal also holds back the welcome card until next visit", async () => {
  const app = await boot({ storage: {}, people: "", before: JOURNAL });
  try {
    assert.deepEqual(offers(app), { journal: true, biometric: false, install: false, welcome: false });
  } finally { app.close(); }
});

test("a start-up that fails does not block the install offer for good", async () => {
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", fakes: { routes: { "/healthz": "error" } } });
  try {
    app.w.eval(`show(chatScreen); ${INSTALLABLE} startSession(true)`);
    await app.advance(2000);
    app.w.eval("showInstallBanner()");
    assert.ok(doc(app).querySelector(".install-banner"));
  } finally { app.close(); }
});
