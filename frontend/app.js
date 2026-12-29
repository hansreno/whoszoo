// WhosZoo — Frontend App v1.9.32
const APP_VERSION = "1.9.32";
// voice-logic.js loads before this file. A stale cached copy (or none) must not
// break the app: voice is disabled with a clear message instead.
const VOICE_LOGIC_OK = typeof VoiceLogic !== "undefined" && VoiceLogic.version === APP_VERSION;

function escapeHtml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const CONFIG_KEY       = "whoszoo_config";
const SESSION_KEY      = "whoszoo_session";
const JOURNAL_DRAFT_KEY = "whoszoo_journal_draft";
const TIMEOUT_KEY      = "whoszoo_timeout";
const WEBAUTHN_KEY      = "whoszoo_webauthn_cred";
const WEBAUTHN_SKIP_KEY = "whoszoo_webauthn_skip";
const VOICE_INPUT_KEY   = "whoszoo_voice_input";
const VOICE_PRIVACY_KEY = "whoszoo_voice_privacy_seen";
const TOKEN_SAVER_KEY   = "whoszoo_token_saver";
const WHISPER_LANG_KEY  = "whoszoo_whisper_lang";
const LANG_KEY          = "whoszoo_lang";

// Mirrors PASSPHRASE_MIN_LENGTH in worker.js. The worker enforces it; this is
// only so the user gets an instant message instead of a round trip. Checked
// solely when SETTING a passphrase — never on login, so an existing user with
// a shorter one is never blocked from their own app.
const PASSPHRASE_MIN_LENGTH = 12;

function helpUrl(from) {
  const lang = localStorage.getItem(LANG_KEY) || "en";
  const file = lang === "en" ? "help.html" : `help.${lang}.html`;
  return `${file}?from=${from}&v=${APP_VERSION}`;
}

// ---- WebAuthn helpers ----
function waB64urlToBytes(str) {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64.padEnd(b64.length + (4 - b64.length % 4) % 4, "=");
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}
function waBytesToB64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}
function waBytesToB64(bytes) {
  return btoa(String.fromCharCode(...bytes));
}
const _savedTimeout = parseInt(localStorage.getItem(TIMEOUT_KEY) ?? "30", 10);
let inactivityMs = _savedTimeout === 0 ? Infinity : _savedTimeout * 60 * 1000;

let config  = { url: "" };
let session = null; // { token, expiresAt } — lives in sessionStorage, cleared on tab close
let _lastActivity = Date.now();
let messages = [];
let pendingWrite = null;
let writeQueue = [];      // remaining writes when a response proposes multiple
let writeQueueTotal = 0;  // total in current batch (for "X of Y" display)
let pendingDisambig = null; // { options: [...], query: "..." }

// ---- Conversation mode state ----
let convMode = false;
let convAudio = null;         // currently playing Audio object (HTMLMediaElement path)
let convAudioSource = null;   // currently playing AudioBufferSourceNode (AudioContext path)
let convRecognition = null;   // active recognition instance
let convState = "idle";       // idle | listening | thinking | speaking | paused
let convMuted = false;        // mic muted (audio unaffected)
let whisperTranscribeAbort = null; // AbortController for the in-flight /transcribe — aborted on exit, hard stop, lock, and mute (mute cancels an unanswered turn)
let journalDictating = false; // true when in a multi-turn journal dictation in conv mode
let noSpeechCount = 0;        // consecutive no-speech events while journalDictating
let convDoSend = null;        // set by convListen, called by orb tap in captured state
let convRecognizerToken = null; // new object per convListen() and at each invalidation site; guards stale onend/onerror
let speakToken = {};             // new object per speakText(); replaced on hard stop, exit and lock so a stale reply does nothing
let whisperStartToken = {};      // new object per startWhisperPTT(); replaced on hard stop, exit and lock
const cmdHistory = [];        // terminal-style input history
let cmdHistoryIdx = -1;       // current position walking history; -1 = live input
let cmdHistoryDraft = "";     // saves in-progress text when walking back
let journalChunks = [];       // accumulated chunk texts — isolated from the chat messages array

let pendingAttachments = []; // array of { type, mimeType, base64, dataUrl, name } or { type:'text', text, name } — max 5
let _lastSentImage = null;    // { base64, mimeType } — captured before clearAttachment()
// "<file>::<section>" → { file, section, filenames } for every record in an
// active memory file that has photos. Keyed by file AND section because
// section headers collide across files far more easily than person names do
// (a dated "## 2026-08-30" can legitimately exist in both reflections.md and
// loops.md); the section name is kept in the value for chat-text matching.
let _recordsWithPhotos = new Map();
const _photoKey = (file, section) => `${file}::${section}`;

// Central mutators so the four call sites that keep this cache in sync after a
// photo add/delete can't drift apart on key shape.
function setRecordPhotos(file, section, filenames) {
  if (!file || !section) return;
  if (filenames.length) _recordsWithPhotos.set(_photoKey(file, section), { file, section, filenames });
  else _recordsWithPhotos.delete(_photoKey(file, section));
}
function addRecordPhoto(file, section, filename) {
  if (!file || !section) return;
  const existing = _recordsWithPhotos.get(_photoKey(file, section));
  const filenames = existing ? existing.filenames : [];
  if (!filenames.includes(filename)) setRecordPhotos(file, section, [...filenames, filename]);
}
let pendingRecallContext = null; // { section, file, content } — vault record injected into next chat
let attachmentsInHistory = []; // { name, type } of attachments already sent — stays until /cls
let dragCounter = 0;
let modelPref = localStorage.getItem("whoszoo_model") || "haiku";
// Retired OpenAI voices (shut down 2027-01-06) map to their Cloudflare
// replacements, so a phone with an old saved preference keeps speaking.
const VOICE_MIGRATION = { marin: "asteria", onyx: "orion" };
let voicePref = localStorage.getItem("whoszoo_voice") || "asteria";
if (VOICE_MIGRATION[voicePref]) {
  voicePref = VOICE_MIGRATION[voicePref];
  try { localStorage.setItem("whoszoo_voice", voicePref); } catch {}
}
const VOICES = ["asteria", "orion", "brittney", "callum"];
// archiveMode: 0=off, 1=archive tier on
// Migration: old "true"→1, "false"/"null"→0, "2"→1 (deep mode removed in v1.3.0)
const _rawArchive = localStorage.getItem("whoszoo_archive");
let archiveMode = (_rawArchive === "1" || _rawArchive === "2" || _rawArchive === "true") ? 1 : 0;
if (_rawArchive === "true" || _rawArchive === "false" || _rawArchive === "2") localStorage.setItem("whoszoo_archive", String(archiveMode));

// ---- Elements ----
const dropOverlay         = document.getElementById("drop-overlay");
const attachmentPreview   = document.getElementById("attachment-preview");
const attachBtn           = document.getElementById("attach-btn");
const stopBtn             = document.getElementById("stop-btn");
const fileInput           = document.getElementById("file-input");
const settingsScreen  = document.getElementById("settings-screen");
const loadingScreen   = document.getElementById("loading-screen");
const chatScreen      = document.getElementById("chat-screen");

// Keep all screens above the virtual keyboard on mobile
if (window.visualViewport) {
  const _onVV = () => {
    const h = window.visualViewport.height + 'px';
    const t = window.visualViewport.offsetTop + 'px';
    [settingsScreen, loadingScreen, chatScreen, document.getElementById("notes-view")].forEach(s => { s.style.height = h; s.style.top = t; });
    // Cap textarea to 30% of visible viewport so keyboard never pushes it off-screen
    inputEl.style.maxHeight = Math.round(window.visualViewport.height * 0.30) + 'px';
  };
  window.visualViewport.addEventListener('resize', _onVV);
  window.visualViewport.addEventListener('scroll', _onVV);
}
const loadingText     = document.getElementById("loading-text");
const messagesEl      = document.getElementById("messages");
const inputEl         = document.getElementById("input");
const sendBtn         = document.getElementById("send-btn");
const settingsBtn     = document.getElementById("settings-btn");
const menuBtn         = document.getElementById("menu-btn");
const appMenu         = document.getElementById("app-menu");
const clsBtn          = document.getElementById("cls-btn");
const copyChatBtn     = document.getElementById("copy-chat-btn");
const settingsUrl             = document.getElementById("settings-url");
const settingsKey             = document.getElementById("settings-key");
const settingsSave            = document.getElementById("settings-save");
const setupForm               = document.getElementById("setup-form");
const loginForm               = document.getElementById("login-form");
const setupPassphraseEl       = document.getElementById("setup-passphrase");
const setupPassphraseConfirm  = document.getElementById("setup-passphrase-confirm");
const loginPassphraseEl       = document.getElementById("login-passphrase");
const loginBtn                = document.getElementById("login-btn");
const loginForgotBtn          = document.getElementById("login-forgot-btn");
const loginBiometricBtn       = document.getElementById("login-biometric-btn");
const settingsPanel           = document.getElementById("settings-panel");
const panelUrl                = document.getElementById("panel-url");
const panelSaveUrl            = document.getElementById("panel-save-url");
const panelChangePassphrase   = document.getElementById("panel-change-passphrase");
const panelSignout            = document.getElementById("panel-signout");
const panelMain               = document.getElementById("panel-main");
const cpForm                  = document.getElementById("panel-change-passphrase-form");
const cpCurrent               = document.getElementById("cp-current");
const cpNew                   = document.getElementById("cp-new");
const cpConfirm               = document.getElementById("cp-confirm");
const cpSave                  = document.getElementById("cp-save");
const cpCancel                = document.getElementById("cp-cancel");
const previewOverlay  = document.getElementById("preview-overlay");
const previewSummary  = document.getElementById("preview-summary");
const previewContent  = document.getElementById("preview-content");
const previewConfirm  = document.getElementById("preview-confirm");
const previewReject   = document.getElementById("preview-reject");
const toast           = document.getElementById("toast");
const convOverlay     = document.getElementById("conv-overlay");
const convCtxPct      = document.getElementById("conv-ctx-pct");
const convResetCtxBtn = document.getElementById("conv-reset-ctx");
const convOrb         = document.getElementById("conv-orb");
const convLabel       = document.getElementById("conv-label");
const convExit        = document.getElementById("conv-exit");
const convMuteBtn     = document.getElementById("conv-mute");
const convDiscardBtn    = document.getElementById("conv-discard");
const convFinishBtn     = document.getElementById("conv-finish");
const convTranscriptEl  = document.getElementById("conv-transcript");
const convTapToHearBtn  = document.getElementById("conv-tap-to-hear");
const convAudioReasonEl = document.getElementById("conv-audio-reason");
const convBtn         = document.getElementById("conv-btn");
const journalBadge       = document.getElementById("journal-mode-badge");
const journalChunkListEl = document.getElementById("journal-chunk-list");
const journalExitDialog  = document.getElementById("journal-exit-dialog");
const convContent        = document.getElementById("conv-content");
const modelBtn        = document.getElementById("model-btn");
const cacheBadge      = document.getElementById("cache-badge");
const voiceBtn        = document.getElementById("conv-voice-btn");
const archiveBtn      = document.getElementById("archive-btn");
const convArchiveBtn  = document.getElementById("conv-archive-btn");
const convTransferBtn = document.getElementById("conv-transfer-btn");
const chatHeader      = document.querySelector(".chat-header");
const cmdSuggestions  = document.getElementById("cmd-suggestions");

const COMMANDS = [
  { cmd: "/archive ",              desc: t("cmd.desc.archive") },
  { cmd: "/archive-review",        desc: t("cmd.desc.archive-review"), cost: "haiku" },
  { cmd: "/archive-review ignored",desc: t("cmd.desc.archive-review-ignored") },
  { cmd: "/deep ",                 desc: t("cmd.desc.deep") },
  { cmd: "/deep-review",           desc: t("cmd.desc.deep-review"), cost: "haiku" },
  { cmd: "/deep-review ignored",   desc: t("cmd.desc.deep-review-ignored") },
  { cmd: "/audit",                 desc: t("cmd.desc.audit") },
  { cmd: "/audit deep",            desc: t("cmd.desc.audit-deep"), cost: "haiku" },
  { cmd: "/audit ignored",         desc: t("cmd.desc.audit-ignored") },
  { cmd: "/restore ",              desc: t("cmd.desc.restore") },
  { cmd: "/cls",                   desc: t("cmd.desc.cls") },
  { cmd: "/compact ",              desc: t("cmd.desc.compact"), cost: "haiku" },
  // /compact-review takes an optional file arg with a finite set of valid
  // values. Same pattern as /browse — explicit entries collapse the
  // "which file?" decision into an arrow-key choice.
  { cmd: "/compact-review",             desc: t("cmd.desc.compact-review"), cost: "haiku" },
  { cmd: "/compact-review people",      desc: t("cmd.desc.compact-review-people"), cost: "haiku" },
  { cmd: "/compact-review loops",       desc: t("cmd.desc.compact-review-loops"), cost: "haiku" },
  { cmd: "/compact-review fragments",   desc: t("cmd.desc.compact-review-fragments"), cost: "haiku" },
  { cmd: "/compact-review reflections", desc: t("cmd.desc.compact-review-reflections"), cost: "haiku" },
  // /browse has a finite set of valid second-args (4 files × 3 tiers). Listed
  // explicitly so the autocomplete dropdown becomes a "menu" the user can
  // arrow-key through instead of a free-form text command. Also keeps Claude
  // out of the loop entirely — /browse is always handled client-side.
  { cmd: "/browse people",              desc: t("cmd.desc.browse-people") },
  { cmd: "/browse loops",               desc: t("cmd.desc.browse-loops") },
  { cmd: "/browse fragments",           desc: t("cmd.desc.browse-fragments") },
  { cmd: "/browse reflections",         desc: t("cmd.desc.browse-reflections") },
  { cmd: "/browse archive people",      desc: t("cmd.desc.browse-archive-people") },
  { cmd: "/browse archive loops",       desc: t("cmd.desc.browse-archive-loops") },
  { cmd: "/browse archive fragments",   desc: t("cmd.desc.browse-archive-fragments") },
  { cmd: "/browse archive reflections", desc: t("cmd.desc.browse-archive-reflections") },
  { cmd: "/browse cold people",         desc: t("cmd.desc.browse-cold-people") },
  { cmd: "/browse cold loops",          desc: t("cmd.desc.browse-cold-loops") },
  { cmd: "/browse cold fragments",      desc: t("cmd.desc.browse-cold-fragments") },
  { cmd: "/browse cold reflections",    desc: t("cmd.desc.browse-cold-reflections") },
  { cmd: "/costs",           desc: t("cmd.desc.costs") },
  { cmd: "/delete ",         desc: t("cmd.desc.delete") },
  { cmd: "/diagnostics",     desc: t("cmd.desc.diagnostics") },
  { cmd: "/security",        desc: t("cmd.desc.security") },
  { cmd: "/edit ",           desc: t("cmd.desc.edit") },
  { cmd: "/export",          desc: t("cmd.desc.export") },
  { cmd: "/export-plain",    desc: t("cmd.desc.export-plain") },
  { cmd: "/help",            desc: t("cmd.desc.help") },
  { cmd: "/import",          desc: t("cmd.desc.import") },
  { cmd: "/import-contacts", desc: t("cmd.desc.import-contacts") },
  { cmd: "/journal ",        desc: t("cmd.desc.journal"), cost: "chat" },
  { cmd: "/journal-flush",   desc: t("cmd.desc.journal-flush") },
  { cmd: "/memory-game",     desc: t("cmd.desc.memory-game"), cost: "chat" },
  { cmd: "/mnemonic ",       desc: t("cmd.desc.mnemonic"), cost: "chat" },
  { cmd: "/l",               desc: t("cmd.desc.l") },
  { cmd: "/r",               desc: t("cmd.desc.r") },
  { cmd: "/recall ",         desc: t("cmd.desc.recall") },
  { cmd: "/references ",     desc: t("cmd.desc.references") },
  { cmd: "/reset",           desc: t("cmd.desc.reset") },
  { cmd: "/transfer",        desc: t("cmd.desc.transfer") },
];
const COST_INDICATOR = { haiku: ["¢", "cost-haiku"], chat: ["$", "cost-chat"] };
const archiveModal    = document.getElementById("archive-modal");
const archiveModalBody= document.getElementById("archive-modal-body");
const archiveConfirm  = document.getElementById("archive-modal-confirm");
const archiveCancel   = document.getElementById("archive-modal-cancel");
const archiveClose    = document.getElementById("archive-modal-close");
const deepModal       = document.getElementById("deep-modal");
const deepModalBody   = document.getElementById("deep-modal-body");
const deepConfirm     = document.getElementById("deep-modal-confirm");
const deepCancel      = document.getElementById("deep-modal-cancel");
const deepClose       = document.getElementById("deep-modal-close");
const compactModal    = document.getElementById("compact-modal");
const compactModalBody= document.getElementById("compact-modal-body");
const compactConfirm  = document.getElementById("compact-modal-confirm");
const compactCancel   = document.getElementById("compact-modal-cancel");
const compactClose    = document.getElementById("compact-modal-close");
const editModal       = document.getElementById("edit-modal");
const editModalSectionName = document.getElementById("edit-modal-section-name");
const editModalTierBadge   = document.getElementById("edit-modal-tier-badge");
const editModalTa          = document.getElementById("edit-modal-ta");
const editModalFindbar    = document.getElementById("edit-modal-findbar");
const editModalFindLabel  = document.getElementById("edit-modal-find-label");
const editModalFindPrev   = document.getElementById("edit-modal-find-prev");
const editModalFindNext   = document.getElementById("edit-modal-find-next");
const editModalError      = document.getElementById("edit-modal-error");
const editModalClose  = document.getElementById("edit-modal-close");
const editModalCancel = document.getElementById("edit-modal-cancel");
const editModalSave   = document.getElementById("edit-modal-save");
const editModalDelete = document.getElementById("edit-modal-delete");
const editModalMoveBtn1 = document.getElementById("edit-modal-move-btn1");
const editModalMoveBtn2 = document.getElementById("edit-modal-move-btn2");
const editModalCloseLoopBtn = document.getElementById("edit-modal-close-loop-btn");
const editModalReopenBtn    = document.getElementById("edit-modal-reopen-btn");
const editModalChecklist    = document.getElementById("edit-modal-checklist");
const editModalConfirmStrip   = document.getElementById("edit-modal-confirm-strip");
const editModalConfirmLabel   = document.getElementById("edit-modal-confirm-label");
const editModalConfirmCancel  = document.getElementById("edit-modal-confirm-cancel");
const editModalConfirmMove    = document.getElementById("edit-modal-confirm-move");
const deleteModal        = document.getElementById("delete-modal");
const deleteModalTarget  = document.getElementById("delete-modal-target");
const deleteModalContent = document.getElementById("delete-modal-content");
const deleteModalInput   = document.getElementById("delete-modal-input");
const deleteModalCancel  = document.getElementById("delete-modal-cancel");
const deleteModalConfirm = document.getElementById("delete-modal-confirm");
let deleteModalPending   = null; // { filename, section }
let currentEditTarget    = null; // { filename, section, occurrenceIndex }
const importFileInput    = document.getElementById("import-file-input");
const exportModal        = document.getElementById("export-modal");
const exportPwEl         = document.getElementById("export-pw");
const exportPw2El        = document.getElementById("export-pw2");
const exportModalErrorEl = document.getElementById("export-modal-error");
const exportModalConfirm = document.getElementById("export-modal-confirm");
const exportModalCancel  = document.getElementById("export-modal-cancel");
const importModal        = document.getElementById("import-modal");
const importPhase1       = document.getElementById("import-phase1");
const importPhase2       = document.getElementById("import-phase2");
const importFilenameEl   = document.getElementById("import-filename");
const importPwEl         = document.getElementById("import-pw");
const importModalErrorEl = document.getElementById("import-modal-error");
const importModalDecrypt = document.getElementById("import-modal-decrypt");
const importModalCancel  = document.getElementById("import-modal-cancel");
const importSummaryEl    = document.getElementById("import-summary");
const importConfirmInput = document.getElementById("import-confirm-input");
const importModalError2  = document.getElementById("import-modal-error2");
const importModalConfirmBtn = document.getElementById("import-modal-confirm");
const importModalCancel2 = document.getElementById("import-modal-cancel2");
const importModalBack    = document.getElementById("import-modal-back");
let importPendingPayload = null;
const accessKeyGateModal   = document.getElementById("access-key-gate-modal");
const accessKeyGateInput   = document.getElementById("access-key-gate-input");
const accessKeyGateError   = document.getElementById("access-key-gate-error");
const accessKeyGateConfirm = document.getElementById("access-key-gate-confirm");
const accessKeyGateCancel  = document.getElementById("access-key-gate-cancel");
let accessKeyGateCallback  = null;
const exportZipModal     = document.getElementById("export-zip-modal");
const exportZipInput     = document.getElementById("export-zip-input");
const exportZipError     = document.getElementById("export-zip-error");
const exportZipConfirm   = document.getElementById("export-zip-confirm");
const exportZipCancel    = document.getElementById("export-zip-cancel");
const resetModal         = document.getElementById("reset-modal");
const resetAccessKey     = document.getElementById("reset-access-key");
const resetConfirmWord   = document.getElementById("reset-confirm-word");
const resetNewName       = document.getElementById("reset-new-name");
const resetError         = document.getElementById("reset-error");
const resetConfirmBtn    = document.getElementById("reset-confirm");
const resetCancelBtn     = document.getElementById("reset-cancel");
const contextAttachBar   = document.getElementById("context-attach-bar");
const contextAttachNames = document.getElementById("context-attach-names");

// Vault context clear button
document.getElementById("vault-context-clear").addEventListener("click", () => {
  pendingRecallContext = null;
  updateVaultBar();
  updateMemoryBadge(_workingBytes); // drop the vault-tokens line from the badge tooltip
  appendMessage("system", t("chat.cold-storage-cleared"));
});

// ---- Command Autocomplete ----
let cmdActiveIdx = -1;

function updateCmdSuggestions() {
  const val = inputEl.value;
  if (!val.startsWith("/")) { hideCmdSuggestions(); return; }
  const lower = val.toLowerCase();
  const matches = COMMANDS.filter(c => c.cmd.startsWith(lower)).sort((a, b) => a.cmd.localeCompare(b.cmd));
  if (matches.length === 0 || (matches.length === 1 && matches[0].cmd === val)) {
    hideCmdSuggestions(); return;
  }
  cmdActiveIdx = -1;
  cmdSuggestions.innerHTML = "";
  matches.forEach(item => {
    const div = document.createElement("div");
    div.className = "cmd-suggestion";
    const matched = item.cmd.slice(0, val.length);
    const rest = item.cmd.slice(val.length);
    const [costChar, costClass] = COST_INDICATOR[item.cost] || ["", ""];
    const costSpan = costChar ? ` <span class="cmd-cost ${costClass}" title="${escapeHtml(t("cmd.cost-legend"))}">${costChar}</span>` : "";
    div.innerHTML = `<strong>${matched}</strong>${rest} <span class="cmd-desc">${item.desc}</span>${costSpan}`;
    div.addEventListener("mousedown", e => {
      e.preventDefault();
      inputEl.value = item.cmd;
      hideCmdSuggestions();
      inputEl.focus();
    });
    cmdSuggestions.appendChild(div);
  });
  // Phones never show the ¢ / $ tooltip, so say what the marks mean once,
  // under the list, whenever one of them is on screen.
  if (matches.some(m => COST_INDICATOR[m.cost])) {
    const legend = document.createElement("div");
    legend.className = "cmd-legend";
    legend.textContent = t("cmd.cost-legend");
    cmdSuggestions.appendChild(legend);
  }
  cmdSuggestions.classList.remove("hidden");
}

function hideCmdSuggestions() {
  cmdSuggestions.classList.add("hidden");
  cmdSuggestions.innerHTML = "";
  cmdActiveIdx = -1;
}

function updateActiveItem() {
  const items = cmdSuggestions.querySelectorAll(".cmd-suggestion");
  items.forEach((el, i) => el.classList.toggle("active", i === cmdActiveIdx));
  if (cmdActiveIdx >= 0 && items[cmdActiveIdx]) {
    items[cmdActiveIdx].scrollIntoView({ block: "nearest" });
  }
}

// ---- Memory Health Check ----
// ---- Memory health teaching ladder ----
// Reads diagnostics output and decides what to teach based on combined %
// (active + archive vs Claude's budget) and which "track" the user is in
// (track is determined by archive size — early phase doesn't yet introduce
// cold storage; established users get the cold-storage lever).
//
// Threshold table:                 Track A vs B based on archive size:
//   < 50%  silent                    < 20% of cap  → Track A (early phase)
//   70-85% info  📦                   20-40%        → Track AB (transition)
//   85-95% warn  ⚠                    >= 40%        → Track B (established)
//   >= 95% urgent 🚨
function _memoryHealth(d) {
  const cap          = d.tokenBudget.cap;
  const activeTokens = d.tokenBudget.used;
  const archiveTokens = (d.archiveBudget && d.archiveBudget.tokens) || 0;
  const combinedPct  = Math.round((activeTokens + archiveTokens) / cap * 100);
  const archivePct   = Math.round(archiveTokens / cap * 100);
  const activeK   = Math.round(activeTokens / 1000);
  const archiveK  = Math.round(archiveTokens / 1000);

  let tier;
  if (combinedPct >= 95) tier = "urgent";
  else if (combinedPct >= 85) tier = "warn";
  else if (combinedPct >= 70) tier = "info";
  else tier = "ok";

  let track;
  if (archivePct < 20) track = "A";
  else if (archivePct < 40) track = "AB";
  else track = "B";

  return { tier, track, combinedPct, activeTokens, archiveTokens, activeK, archiveK, cap };
}

function _firstTimeIntro(h) {
  const stat = t("tidy.health-stat", { active: h.activeK, archive: h.archiveK, pct: h.combinedPct });
  if (h.track === "A") return t("tidy.health-intro-a", { stat });
  if (h.track === "AB") return t("tidy.health-intro-ab", { stat });
  return t("tidy.health-intro-b", { stat });
}

function _repeatNudge(h) {
  const stat = t("tidy.nudge-stat", { pct: h.combinedPct, active: h.activeK, archive: h.archiveK });
  // Tier 70-85
  if (h.tier === "info") {
    if (h.track === "A")  return t("tidy.nudge-info-a", { stat });
    if (h.track === "AB") return t("tidy.nudge-info-ab", { stat });
    return                       t("tidy.nudge-info-b", { stat });
  }
  // Tier 85-95
  if (h.tier === "warn") {
    if (h.track === "A")  return t("tidy.nudge-warn-a", { stat });
    if (h.track === "AB") return t("tidy.nudge-warn-ab", { stat });
    return                       t("tidy.nudge-warn-b", { stat });
  }
  // Tier 95+
  if (h.track === "A")  return t("tidy.nudge-crit-a", { stat });
  if (h.track === "AB") return t("tidy.nudge-crit-ab", { stat });
  return                       t("tidy.nudge-crit-b", { stat });
}

// ---- "Since last time" card (v1.9.16) ----
// Everything worth knowing when the app opens (last login, an export since
// then, open loops, a waiting transfer, memory filling up) goes into ONE card
// at the top of the chat instead of a pile of separate messages. Each check
// fills its own row when it answers; rows keep this order whichever answers
// first. Not a .message, so /transfer never copies it to another device.
const SINCE_ROW_ORDER = ["alert", "login", "loops", "transfer", "memory"];
// True from startSession until the first thing the user sends or resets: a
// transfer found then belongs in the card, one found later at the bottom.
let _sinceStartup = false;

function sinceCard(create = true) {
  let card = document.getElementById("since-card");
  if (card || !create) return card;
  card = document.createElement("div");
  card.id = "since-card";
  card.className = "since-card";
  const head = document.createElement("div");
  head.className = "since-head";
  const title = document.createElement("span");
  title.className = "since-title";
  title.textContent = t("since.title");
  const close = document.createElement("button");
  close.className = "since-dismiss";
  close.textContent = "✕";
  close.title = t("tooltip.dismiss");
  close.setAttribute("aria-label", t("tooltip.dismiss"));
  close.addEventListener("click", () => card.remove());
  head.append(title, close);
  card.appendChild(head);
  messagesEl.insertBefore(card, messagesEl.firstChild);
  return card;
}

function setSinceRow(key, row) {
  const card = sinceCard();
  row.classList.add("since-row");
  row.dataset.row = key;
  const old = card.querySelector(`.since-row[data-row="${key}"]`);
  if (old && old !== row) old.remove();
  const rank = SINCE_ROW_ORDER.indexOf(key);
  const next = [...card.querySelectorAll(".since-row")].find(r => r !== row && SINCE_ROW_ORDER.indexOf(r.dataset.row) > rank);
  card.insertBefore(row, next || null);
}

// A row is one line of text plus optional buttons on the right.
function sinceRow(text, buttons = []) {
  const row = document.createElement("div");
  const line = document.createElement("div");
  line.className = "since-line";
  const textEl = document.createElement("span");
  textEl.className = "since-text";
  textEl.textContent = text;
  line.append(textEl, ...buttons);
  row.appendChild(line);
  return row;
}

function sinceButton(label, cls, onClick) {
  const b = document.createElement("button");
  b.className = `since-btn ${cls}`;
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

// A View / Learn more toggle that unfolds `fold` under the row.
function sinceFoldButton(label, cls, fold) {
  const b = sinceButton(label, cls, () => {
    const opening = fold.classList.contains("hidden");
    fold.classList.toggle("hidden", !opening);
    b.textContent = opening ? t("since.hide") : label;
  });
  return b;
}

// The card goes once its last row does (e.g. "Not now" on a transfer).
function pruneSinceCard() {
  const card = sinceCard(false);
  if (card && !card.querySelector(".since-row")) card.remove();
}

// Headings of the loops that are closed. The first Status line counts, the
// same rule checkDailyBrief() uses; no Status line means open.
function closedLoopTitles(text) {
  const closed = new Set();
  let title = null;
  for (const line of text.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+)/);
    if (h) { title = h[1].trim(); continue; }
    const st = title && line.match(/^[-–]\s+Status:\s*(.+)/i);
    if (!st) continue;
    if (/^(closed|resolved)$/i.test(st[1].trim())) closed.add(title);
    title = null;
  }
  return closed;
}

async function checkDailyBrief() {
  try {
    const today = new Date().toLocaleDateString("en-CA");
    const todayMs = new Date(today).getTime();
    const weekMs = todayMs + 7 * 24 * 60 * 60 * 1000;

    const res = await api("/getMemoryFile?filename=loops.md", "GET");
    if (!res.ok) return;
    const text = await res.text();
    const lines = text.split("\n");

    // Parse loop sections — use FIRST status occurrence (canonical)
    const loops = [];
    let cur = null, inNextSteps = false;
    const flush = () => {
      if (!cur) return;
      const st = (cur.status || "").toLowerCase();
      if (st === "closed" || st === "resolved") { cur = null; inNextSteps = false; return; }
      loops.push(cur);
      cur = null; inNextSteps = false;
    };
    for (const line of lines) {
      const hm = line.match(/^##\s+(\d{4}-\d{2}-\d{2})\s+[-–]\s+(.+)/);
      if (hm) {
        flush();
        cur = { fullTitle: hm[1] + " – " + hm[2].trim(), title: hm[2].trim(), date: hm[1], status: "", due: "", totalItems: 0, doneItems: 0 };
        inNextSteps = false;
        continue;
      }
      if (!cur) continue;
      // Track ### subsections — enter/exit Next Steps
      if (/^###\s+Next Steps/i.test(line)) { inNextSteps = true; continue; }
      if (/^###/.test(line)) { inNextSteps = false; continue; }
      const sm = line.match(/^[-–]\s+Status:\s*(.+)/i);
      if (sm && !cur.status) { cur.status = sm[1].trim(); continue; } // first occurrence only
      const dm = line.match(/^[-–]\s+Due:\s*(\d{4}-\d{2}-\d{2})/i);
      if (dm) { cur.due = dm[1].trim(); continue; }
      // New checkbox format (flat body)
      if (/^[-–]\s+\[x\]/i.test(line)) { cur.totalItems++; cur.doneItems++; continue; }
      if (/^[-–]\s+\[ \]/.test(line)) { cur.totalItems++; continue; }
      // Old format: plain bullets inside ### Next Steps count as unchecked items
      if (inNextSteps && /^[-–]\s+\S/.test(line) && !/^[-–]\s+\w+:/i.test(line)) { cur.totalItems++; }
    }
    flush();

    // Categorise: overdue/today/week by due date, OR has unchecked items, OR recently created
    const overdue = [], dueToday = [], dueWeek = [], hasItems = [], recent = [];
    for (const lp of loops) {
      let placed = false;
      if (lp.due) {
        const dueMs = new Date(lp.due).getTime();
        if (!isNaN(dueMs)) {
          if (dueMs < todayMs)      { overdue.push(lp);  placed = true; }
          else if (dueMs === todayMs){ dueToday.push(lp); placed = true; }
          else if (dueMs <= weekMs)  { dueWeek.push(lp);  placed = true; }
          // due date > 1 week away — fall through to hasItems/recent check
        }
      }
      if (!placed) {
        if (lp.totalItems > 0 && lp.doneItems < lp.totalItems) {
          hasItems.push(lp);
        } else {
          recent.push(lp); // any open loop with no due date and no items
        }
      }
    }

    const allEntries = [...overdue, ...dueToday, ...dueWeek, ...hasItems, ...recent];
    if (!allEntries.length) return;

    // One row in the Since last time card; View unfolds the tappable list.
    const parts = [];
    if (overdue.length)  parts.push(t("brief.part-overdue",    { n: overdue.length }));
    if (dueToday.length) parts.push(t("brief.part-due-today",  { n: dueToday.length }));
    if (dueWeek.length)  parts.push(t("brief.part-due-week",   { n: dueWeek.length }));
    if (hasItems.length) parts.push(t("brief.part-open-tasks", { n: hasItems.length }));
    if (recent.length)   parts.push(t("brief.part-new",        { n: recent.length }));
    const fold = document.createElement("div");
    fold.className = "since-fold since-loop-list hidden";

    const list = document.createElement("div");
    list.className = "delete-results-list";

    const addRow = (lp, badge) => {
      const row = document.createElement("div");
      row.className = "delete-result-btn";
      row.tabIndex = 0;
      const nameSpan = document.createElement("span");
      nameSpan.className = "delete-result-name";
      nameSpan.textContent = lp.title;
      const previewSpan = document.createElement("span");
      previewSpan.className = "delete-result-preview";
      let hint = badge;
      if (lp.totalItems > 0) hint += (hint ? " · " : "") + `${lp.doneItems}/${lp.totalItems} done`;
      previewSpan.textContent = hint;
      row.appendChild(nameSpan);
      row.appendChild(previewSpan);
      const openModal = async () => {
        try {
          const r = await api(`/getMemoryFile?filename=loops.md&section=${encodeURIComponent(lp.fullTitle)}`, "GET");
          if (!r.ok) { showToast(t("brief.toast-load-failed")); return; }
          const content = await r.text();
          showEditModal(lp.fullTitle, "loops.md", content, null);
        } catch { showToast(t("brief.toast-open-failed")); }
      };
      row.addEventListener("click", openModal);
      row.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") openModal(); });
      list.appendChild(row);
    };

    overdue.forEach(lp  => addRow(lp, t("brief.badge-overdue",    { date: lp.due })));
    dueToday.forEach(lp => addRow(lp, t("brief.badge-due-today")));
    dueWeek.forEach(lp  => addRow(lp, t("brief.badge-due-date",   { date: lp.due })));
    hasItems.forEach(lp => addRow(lp, t("brief.badge-open-tasks")));
    recent.forEach(lp   => addRow(lp, t("brief.badge-new")));

    fold.appendChild(list);

    const hint = document.createElement("div");
    hint.className = "since-hint";
    hint.textContent = t("brief.hint");
    fold.appendChild(hint);

    const row = sinceRow(t("brief.header", { summary: parts.join(", ") }), [sinceFoldButton(t("since.view"), "since-view-btn", fold)]);
    row.appendChild(fold);
    setSinceRow("loops", row);
  } catch {}
}

async function checkMemoryHealth() {
  try {
    const res = await api("/diagnostics", "GET");
    const d = await res.json();
    if (!d.ok) return;
    const h = _memoryHealth(d);
    if (h.tier === "ok") {
      // Reset the intro flag once user drops below 50% so a future re-introduction
      // can fire if they grow again later.
      if (h.combinedPct < 50) localStorage.removeItem("whoszoo_lifecycle_intro_seen");
      return;
    }
    // Tidy up runs the review the nudge recommends first (a deliberate tap on
    // a ¢ Haiku command, same as typing it). One tap, one review: the button
    // is disabled after it so an impatient second tap is not charged twice.
    const cmd = h.track === "B" ? "/deep-review" : "/archive-review";
    const tidy = sinceButton(t("since.tidy"), "since-tidy-btn", () => {
      if (tidy.disabled) return;
      tidy.disabled = true;
      sendMessage(cmd);
    });
    const buttons = [tidy];
    let more = null;
    if (!localStorage.getItem("whoszoo_lifecycle_intro_seen")) {
      // First time: the three-tier explanation is still offered, folded away.
      more = document.createElement("div");
      more.className = "since-fold since-more hidden";
      more.textContent = _firstTimeIntro(h).replace(/\*\*/g, "");
      buttons.unshift(sinceFoldButton(t("since.more"), "since-more-btn", more));
      localStorage.setItem("whoszoo_lifecycle_intro_seen", "1");
    }
    const row = sinceRow(_repeatNudge(h), buttons);
    if (more) row.appendChild(more);
    setSinceRow("memory", row);
  } catch { /* silent — background check */ }
}

// ---- Installer link card visibility (login + setup screens only) ----
function _showInstallerDownloads(visible) {
  const dlEl = document.getElementById('installer-downloads');
  if (dlEl) dlEl.classList.toggle('hidden', !visible);
}

// ---- Init ----
function init() {
  applyLocale();
  // Sync language dropdown to saved pref
  const langSelect = document.getElementById("panel-language");
  if (langSelect) langSelect.value = localStorage.getItem(LANG_KEY) || "en";
  const whisperLangSelect = document.getElementById("panel-whisper-lang");
  if (whisperLangSelect) whisperLangSelect.value = localStorage.getItem(WHISPER_LANG_KEY) || "en";
  const savedConfig  = localStorage.getItem(CONFIG_KEY);
  const savedSession = sessionStorage.getItem(SESSION_KEY);

  if (savedConfig) {
    const parsed = JSON.parse(savedConfig);
    config = { url: parsed.url || "" };
    // Drop legacy key from storage if it's still there
    if (parsed.key) localStorage.setItem(CONFIG_KEY, JSON.stringify({ url: config.url }));
  } else {
    // No saved config — default to this origin so an already-initialized worker shows
    // the login screen instead of setup on new browsers / incognito sessions.
    config.url = window.location.origin;
  }

  if (savedSession) {
    try {
      const s = JSON.parse(savedSession);
      if (s.token && s.expiresAt > Date.now()) {
        session = s;
        startSession();
        return;
      }
    } catch {}
  }

  // If we have a URL, optimistically show login (the common case for returning users)
  // and probe /authStatus in the background. If the worker hasn't been initialized
  // yet (fresh install — auth_config doesn't exist in KV), swap to setup screen.
  // No URL at all = unambiguous setup screen.
  if (config.url) {
    showLoginScreen();
    fetch(config.url + "/authStatus", { cache: "no-store" })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || d.initialized !== false) return;
        // Don't clobber the user's in-progress typing. If they've started entering
        // a passphrase before the probe resolved, leave the login screen up — the
        // doLogin handler already routes "not_initialized" responses to the setup
        // screen, so they're not stuck.
        if (loginPassphraseEl && loginPassphraseEl.value.length > 0) return;
        showSetupScreen(config.url);
      })
      .catch(() => { /* network blip — leave login screen up; user gets a clearer error if they try to unlock */ });
  } else {
    showSetupScreen();
  }
}

function show(screen) {
  [settingsScreen, loadingScreen, chatScreen].forEach(s => s.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function showSetupScreen(url = "", key = "", mode = "setup") {
  document.getElementById("settings-subtitle").textContent = mode === "recovery"
    ? t("setup.subtitle-recovery")
    : t("setup.subtitle-new");
  setupForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  settingsPanel.classList.add("hidden");
  document.getElementById("settings-help-link").classList.remove("hidden");
  _showInstallerDownloads(true);
  settingsUrl.value = url || window.location.origin;
  settingsKey.value = key;
  setupPassphraseEl.value = "";
  setupPassphraseConfirm.value = "";
  show(settingsScreen);
}

function showLoginScreen() {
  // First-time visitors (no saved config) and returning users both land here when
  // there's a worker URL set. Saved config = returning user; no saved config =
  // someone who clicked a shared link and may not realize this is a personal app.
  const isReturning = !!localStorage.getItem(CONFIG_KEY);
  document.getElementById("settings-subtitle").textContent = isReturning
    ? t("login.subtitle-returning")
    : t("login.subtitle-new-visitor");
  setupForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
  settingsPanel.classList.add("hidden");
  document.getElementById("settings-help-link").classList.remove("hidden");
  _showInstallerDownloads(true);
  loginPassphraseEl.value = "";
  show(settingsScreen);
  const credId = localStorage.getItem(WEBAUTHN_KEY);
  if (credId && window.PublicKeyCredential && config.url) {
    loginBiometricBtn.classList.remove("hidden");
    triggerBiometricUnlock(credId);
  } else {
    loginBiometricBtn.classList.add("hidden");
    setTimeout(() => loginPassphraseEl.focus(), 100);
  }
}

async function triggerBiometricUnlock(credId) {
  if (_loginInProgress) return;
  if (session) return; // stale event fired after a completed login
  _loginInProgress = true;
  try {
    const chalRes = await fetch(config.url + "/webauthn-challenge", { method: "POST", headers: { "Content-Type": "application/json" } });
    const { challenge } = await chalRes.json();
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: waB64urlToBytes(challenge),
        rpId: window.location.hostname,
        allowCredentials: [{ id: waB64urlToBytes(credId), type: "public-key" }],
        userVerification: "required",
        timeout: 60000
      }
    });
    const body = {
      credentialId: waBytesToB64url(new Uint8Array(assertion.rawId)),
      authenticatorData: waBytesToB64url(new Uint8Array(assertion.response.authenticatorData)),
      clientDataJSON:    waBytesToB64url(new Uint8Array(assertion.response.clientDataJSON)),
      signature:         waBytesToB64url(new Uint8Array(assertion.response.signature))
    };
    const res = await fetch(config.url + "/webauthn-auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Biometric auth failed");
    saveSession(data.token, data.expiresAt);
    show(chatScreen);
    inputEl.focus();
    const isResume = sessionStorage.getItem("whoszoo_resume") === "1" && messages.length > 0;
    sessionStorage.removeItem("whoszoo_resume");
    if (isResume) {
      _lastActivity = Date.now();
      offerJournalDraftRestore();
      checkPendingTransfer();
      checkNewVersion();
    } else {
      startSession(true);
    }
  } catch (err) {
    if (err.name === "NotAllowedError") {
      // User cancelled or OS timed out — keep button visible for retry.
      return;
    }
    // Other errors (network blip, transient WebAuthn failure, post-timeout-lock
    // edge cases on iOS Safari) — surface the error but KEEP the button visible
    // so the user can tap it again. Hiding it strands the user on passphrase
    // entry even though they've already enrolled biometrics. Hans hit this on
    // mobile after the inactivity timeout fired.
    showToast(errorText(err) || "Biometric failed — try again or enter your passphrase.");
    setTimeout(() => loginPassphraseEl.focus(), 100);
  } finally {
    _loginInProgress = false;
  }
}

// Offer to restore a suspended journal session. Called at session start and,
// since v1.9.7, on unlock too: the resume path skips startSession, so chunks
// recorded before an auto-lock were otherwise never offered back.
function offerJournalDraftRestore() {
  const rawDraft = sessionStorage.getItem(JOURNAL_DRAFT_KEY);
  if (rawDraft) {
    try {
      const draft = JSON.parse(rawDraft);
      const ageMin = Math.round((Date.now() - draft.savedAt) / 60000);
      const draftChunks = draft.chunks || (draft.messages || []).filter(m => m && m.role === "user").map(m => m.content);
      if (draftChunks.length && ageMin < 60) {
        const notice = appendMessage("system", t(ageMin === 1 ? "everyday.journal-restore-one" : "everyday.journal-restore-many", { n: ageMin }));
        const row = document.createElement("div");
        row.style.cssText = "display:flex;gap:10px;margin-top:10px;";
        // .btn-primary / .btn-secondary both have width:100% (built for the
        // login form). Override with width:auto and flex:2/flex:1 so they
        // share the row proportionally — same pattern as the Edit Record
        // footer. Without this, Restore fills the row and Discard wraps to
        // two lines ("Disca / rd").
        const yes = document.createElement("button");
        yes.className = "btn-primary";
        yes.style.cssText = "flex:2;width:auto;font-size:15px;padding:12px 16px;";
        yes.textContent = t("everyday.journal-restore-btn");
        const no = document.createElement("button");
        no.className = "btn-secondary";
        no.style.cssText = "flex:1;width:auto;font-size:15px;padding:12px 16px;white-space:nowrap;";
        no.textContent = t("everyday.journal-discard-btn");
        yes.addEventListener("click", () => { journalChunks = draftChunks.slice(); journalDictating = true; clearJournalDraft(); notice.remove(); appendMessage("system", t("everyday.journal-restored")); });
        no.addEventListener("click", () => { clearJournalDraft(); notice.remove(); });
        row.append(yes, no);
        notice.appendChild(row);
        return true;
      }
    } catch { sessionStorage.removeItem(JOURNAL_DRAFT_KEY); }
  }
  return false;
}

function lockApp() {
  session = null;
  closeAppMenu();
  closeNotes();
  _loginInProgress = false;
  _sessionStarting = false;
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.setItem("whoszoo_resume", "1"); // unlock resumes this conversation
  // Abort any in-flight stream/TTS and fully tear down conv mode so memory
  // content isn't read aloud and the mic isn't live over the lock screen.
  if (convChatAbort)  { convChatAbort.abort();  convChatAbort  = null; }
  if (convSpeakAbort) { convSpeakAbort.abort(); convSpeakAbort = null; }
  if (whisperTranscribeAbort) { try { whisperTranscribeAbort.abort(); } catch {} whisperTranscribeAbort = null; }
  // End the voice turn: anything still awaiting (a transcription, a mic grant,
  // a reply, a recogniser callback) sees a stale token and does nothing.
  currentTranscription = {};
  convRecognizerToken = {};
  pttToken = {};
  speakToken = {};
  whisperStartToken = {};
  clearTapToHear();
  if (convMode) {
    if (isIOS() && navigator.audioSession) { try { navigator.audioSession.type = "auto"; } catch {} }
    stopConvAudio();
    stopThinkingSound();
    if (thinkingAudioCtx) { try { thinkingAudioCtx.close(); } catch {} thinkingAudioCtx = null; }
    stopConvRecognition();
    stopSilenceDetection(true);
    if (whisperRecorder) { try { whisperRecorder.stop(); } catch {} whisperRecorder = null; whisperChunks = []; }
    if (whisperStream)   { try { whisperStream.getTracks().forEach(t => t.stop()); } catch {} whisperStream = null; }
    whisperStreamStale = false;
    releaseConvWakeLock();
    convMode = false;
    journalDictating = false;
  }
  // Cancel any pending write proposal so it doesn't silently disappear
  if (pendingWrite) {
    pendingWrite = null;
    writeQueue = [];
    writeQueueTotal = 0;
    appendMessage("system", t("everyday.lock-write-cancelled"));
  }
  // Hide all overlays so memory content isn't visible over the lock screen
  closeEditModal();
  previewOverlay.classList.add("hidden");
  deleteModal.classList.add("hidden");
  convOverlay.classList.add("hidden");
  [archiveModal, deepModal, compactModal, exportModal, exportZipModal, resetModal].forEach((el) => el.classList.add("hidden"));
  closeImportModal();
  closeReauthGate();
  closeAppMenu();
  closeLightbox();
  // Restore send/stop button state (finally block in sendMessage may not run if
  // the abort propagates before sendMessage gets a chance to reach it)
  stopBtn.classList.add("hidden");
  sendBtn.classList.remove("hidden");
  // Remove any stale thinking indicators
  messagesEl.querySelectorAll(".message.thinking").forEach(el => el.remove());
  showLoginScreen();
  // _contextTokens/_historyTokens/_messages left intact — restored on resume
}

function saveSession(token, expiresAt) {
  session = { token, expiresAt };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

// ---- Work that must not be cut short ----
// A backup, restore or reset in progress: Back waits and the app does not lock
// itself, because losing the session halfway would leave memory half written.
let _busy = 0;
const whileBusy = (fn) => async (...args) => {
  _busy++;
  try { return await fn(...args); } finally { _busy--; _lastActivity = Date.now(); }
};

// ---- Inactivity timer ----
["click", "keydown", "touchstart"].forEach(e =>
  document.addEventListener(e, () => { _lastActivity = Date.now(); }, { passive: true })
);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && session && !_busy && Date.now() - _lastActivity > inactivityMs) lockApp();
});
setInterval(() => {
  if (session && !_busy && Date.now() - _lastActivity > inactivityMs) lockApp();
}, 60_000);

// ---- Back-button intercept ----
// The phone's Back button must close the top window, or ask before signing out,
// never drop the owner out of the app. Each Back uses up one history entry.
// Chrome skips entries that a page adds without a touch, so re-adding one here
// in popstate does NOT hold: the next Back would leave the app unasked. So a
// stock of entries is laid down during a touch, and popstate only uses them up.
const BACK_GUARDS = 10;
const backGuards = () => (history.state && history.state.guard) || 0;
const addBackGuards = (upTo) => { for (let i = backGuards() + 1; i <= upTo; i++) history.pushState({ app: "whoszoo", guard: i }, ""); };
addBackGuards(1);
let _lastGuard = backGuards();
let _steppingBack = false;
["click", "keydown"].forEach(e =>
  document.addEventListener(e, () => {
    if (_steppingBack) return; // a button pressed by Back itself is not a touch
    addBackGuards(BACK_GUARDS);
    _lastGuard = backGuards();
  }, { capture: true, passive: true })
);

// Text the owner changed by hand. Setting .value from code fires no input event.
const _typedIn = new WeakSet();
document.addEventListener("input", (e) => { if (e.target.tagName === "TEXTAREA") _typedIn.add(e.target); }, true);

// Closes the window in front, one step at a time, by pressing its own Cancel or
// Close button. Topmost first. False when only the chat is left.
function closeTopWindow() {
  const shown = (el) => !el.classList.contains("hidden");
  const press = (id) => document.getElementById(id).click();
  const typed = (el) => [...el.querySelectorAll("textarea")].some((ta) => _typedIn.has(ta));
  const keep = () => showToast(t("everyday.back-unsaved")); // typing is never thrown away by Back
  if (shown(photoLightbox)) closeLightbox();
  else if (_busy) showToast(t("everyday.back-busy"));
  else if (shown(importModal)) press(shown(importPhase2) ? "import-modal-back" : "import-modal-cancel");
  else if (shown(exportModal)) press("export-modal-cancel");
  else if (shown(resetModal)) press("reset-cancel");
  else if (shown(exportZipModal)) press("export-zip-cancel");
  else if (shown(accessKeyGateModal)) press("access-key-gate-cancel");
  else if (shown(deleteModal)) closeDeleteModal();
  else if (shown(editModal)) {
    if (editModalTa.value === (editModalTa.dataset.originalContent || "").replace(/\r\n?/g, "\n")) closeEditModal();
    else keep();
  }
  else if (shown(compactModal)) { if (typed(compactModal)) keep(); else press("compact-modal-close"); }
  else if (shown(deepModal)) press("deep-modal-close");
  else if (shown(archiveModal)) press("archive-modal-close");
  else if (shown(previewOverlay)) { if (typed(previewContent)) keep(); else press("preview-reject"); }
  else if (shown(journalExitDialog)) press("journal-exit-cancel");
  else if (convMode) press("conv-exit"); // asks first when a journal has recordings
  else if (notesOpen()) notesStepBack();
  else if (shown(appMenu)) {
    if (shown(appMenu.querySelector('[data-page="main"]'))) closeAppMenu();
    else showMenuPage("main");
  }
  else if (shown(settingsScreen) && shown(settingsPanel)) press(shown(cpForm) ? "cp-cancel" : "panel-back-btn");
  else return false;
  return true;
}

window.addEventListener("popstate", () => {
  const wentForward = backGuards() > _lastGuard;
  _lastGuard = backGuards();
  if (wentForward) return;
  if (!session) { // already logged out: drop the leftover guards, so the next Back leaves
    if (backGuards()) history.go(-backGuards());
    return;
  }
  if (!backGuards()) addBackGuards(1); // stock used up without a touch: better than nothing
  _steppingBack = true;
  try { if (closeTopWindow()) return; }
  finally { _steppingBack = false; }
  if (confirm(t("everyday.signout-confirm"))) {
    lockApp();
    if (backGuards()) history.go(-backGuards()); // the next Back leaves the app
  }
});

// ---- Setup (first time / recovery) ----
settingsSave.addEventListener("click", async () => {
  const url        = settingsUrl.value.trim().replace(/\/$/, "");
  const key        = settingsKey.value.trim();
  const passphrase = setupPassphraseEl.value;
  const confirm    = setupPassphraseConfirm.value;
  if (!url || !key) { showToast(t("toast.fill-worker-key")); return; }
  if (!passphrase || passphrase.length < PASSPHRASE_MIN_LENGTH) { showToast(t("toast.passphrase-too-short")); return; }
  if (passphrase !== confirm) { showToast(t("toast.passphrase-mismatch")); return; }

  settingsSave.disabled = true;
  settingsSave.textContent = t("setup.btn-setup-loading");
  try {
    const res = await fetch(url + "/initPassword", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Worker-Key": key },
      body: JSON.stringify({ password: passphrase }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Setup failed");
    config = { url };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    saveSession(data.token, data.expiresAt);
    startSession();
  } catch (err) {
    showToast(err.message === "Failed to fetch" ? t("toast.worker-fetch-failed") : err.message);
  } finally {
    settingsSave.disabled = false;
    settingsSave.textContent = t("setup.btn-setup");
  }
});

// ---- Login (returning user) ----
loginBtn.addEventListener("click", doLogin);
loginPassphraseEl.addEventListener("keydown", e => { if (e.key === "Enter") doLogin(); });
loginBiometricBtn.addEventListener("click", () => {
  const credId = localStorage.getItem(WEBAUTHN_KEY);
  if (credId) triggerBiometricUnlock(credId);
});

let _loginInProgress = false;
async function doLogin() {
  const passphrase = loginPassphraseEl.value;
  if (!passphrase) { showToast(t("toast.enter-passphrase")); return; }
  if (_loginInProgress) return;
  if (session) return; // stale event fired after a completed login
  _loginInProgress = true;
  loginBtn.disabled = true;
  loginBtn.textContent = t("login.btn-unlock-loading");
  try {
    const res = await fetch(config.url + "/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passphrase }),
    });
    const data = await res.json();
    if (!data.ok) {
      if (data.error === "not_initialized") {
        showToast(t("toast.no-passphrase-set"));
        showSetupScreen(config.url);
      } else if (res.status === 429) {
        showToast(data.error || "Too many failed attempts — try again in 5 minutes.", 6000);
      } else {
        showToast(t("toast.incorrect-passphrase"));
      }
      return;
    }
    saveSession(data.token, data.expiresAt);
    if (window.PublicKeyCredential && !localStorage.getItem(WEBAUTHN_KEY) && !localStorage.getItem(WEBAUTHN_SKIP_KEY)) {
      sessionStorage.setItem("whoszoo_offer_biometric", "1");
    }
    show(chatScreen);
    inputEl.focus();
    const isResume = sessionStorage.getItem("whoszoo_resume") === "1" && messages.length > 0;
    sessionStorage.removeItem("whoszoo_resume");
    if (isResume) {
      // Conversation is still in memory — just restore activity timer
      _lastActivity = Date.now();
      offerJournalDraftRestore();
      checkPendingTransfer();
      checkNewVersion();
    } else {
      startSession(true);
    }
  } catch { showToast(t("toast.connection-failed")); }
  finally {
    loginBtn.disabled = false;
    loginBtn.textContent = t("login.btn-unlock");
    _loginInProgress = false;
  }
}

loginForgotBtn.addEventListener("click", () => showSetupScreen(config.url, "", "recovery"));

// ---- Logged-in Settings Panel ----
const panelAdvancedToggle = document.getElementById("panel-advanced-toggle");
const panelAdvanced       = document.getElementById("panel-advanced");
const panelAdvancedCaret  = document.getElementById("panel-advanced-caret");
const panelTimeout        = document.getElementById("panel-timeout");
const panelVoiceInput     = document.getElementById("panel-voice-input");
const panelCostCap        = document.getElementById("panel-cost-cap");
const panelTokenSaver     = document.getElementById("panel-token-saver");

const apikeyRows = [
  { key: "ANTHROPIC_API_KEY", input: document.getElementById("apikey-anthropic"),    save: document.getElementById("apikey-anthropic-save"),    status: document.getElementById("apikey-anthropic-status"),    clear: document.getElementById("apikey-anthropic-clear") },
  { key: "ELEVENLABS_API_KEY",input: document.getElementById("apikey-elevenlabs"),    save: document.getElementById("apikey-elevenlabs-save"),    status: document.getElementById("apikey-elevenlabs-status"),    clear: document.getElementById("apikey-elevenlabs-clear") },
];

panelTimeout.value = String(_savedTimeout);
panelTimeout.addEventListener("change", () => {
  const mins = parseInt(panelTimeout.value, 10);
  localStorage.setItem(TIMEOUT_KEY, String(mins));
  inactivityMs = mins === 0 ? Infinity : mins * 60 * 1000;
  showToast(mins === 0 ? t("toast.autolock-disabled") : t("toast.autolock-set", { label: panelTimeout.options[panelTimeout.selectedIndex].text }));
});

let voiceInputPref = localStorage.getItem(VOICE_INPUT_KEY) || "auto";
panelVoiceInput.addEventListener("change", () => {
  voiceInputPref = panelVoiceInput.value;
  localStorage.setItem(VOICE_INPUT_KEY, voiceInputPref);
  const label = t(voiceInputPref === "whisper" ? "settings.opt-whisper" : "settings.opt-auto");
  showToast(t("toast.voice-input-set", { label }));
  // Re-evaluate conv button availability with new pref
  const canVoice = hasSpeechRecognition() || useWhisper();
  convBtn.style.opacity  = canVoice ? "" : "0.35";
  convBtn.style.cursor   = canVoice ? "" : "not-allowed";
  convBtn.title          = canVoice ? "" : "Voice not supported in this browser";
});

panelAdvancedToggle.addEventListener("click", () => {
  const open = !panelAdvanced.classList.contains("hidden");
  panelAdvanced.classList.toggle("hidden", open);
  panelAdvancedCaret.classList.toggle("open", !open);
  if (!open) panelUrl.value = config.url;
});

// API Keys section is collapsed by default — mirrors the Advanced pattern.
// Most users never touch their keys after setup; keeping the section closed
// shortens the main Settings scroll on mobile significantly.
const panelApikeysToggle = document.getElementById("panel-apikeys-toggle");
const panelApikeys       = document.getElementById("panel-apikeys");
const panelApikeysCaret  = document.getElementById("panel-apikeys-caret");
panelApikeysToggle.addEventListener("click", () => {
  const open = !panelApikeys.classList.contains("hidden");
  panelApikeys.classList.toggle("hidden", open);
  panelApikeysCaret.classList.toggle("open", !open);
});

// ---- Whisper language selector ----
document.getElementById("panel-whisper-lang")?.addEventListener("change", (e) => {
  localStorage.setItem(WHISPER_LANG_KEY, e.target.value);
});

// ---- Language selector ----
document.getElementById("panel-language")?.addEventListener("change", (e) => {
  const lang = e.target.value;
  localStorage.setItem(LANG_KEY, lang);
  // Reload so locales.js picks up the new language on next load.
  // locales.js reads localStorage at parse time, so a full reload is the
  // simplest way to re-apply without reinitializing every translated element.
  location.reload();
});

function showSettingsPanel() {
  document.getElementById("settings-subtitle").textContent = t("settings.title");
  setupForm.classList.add("hidden");
  loginForm.classList.add("hidden");
  panelVoiceInput.value = voiceInputPref;
  settingsPanel.classList.remove("hidden");
  panelMain.classList.remove("hidden");
  // Links to the public update notes. Built as an element rather than innerHTML so the
  // version string can never be interpreted as markup, and so the strict app CSP is not
  // relied on as the only thing standing between a constant and injection.
  const verEl = document.getElementById("app-version-display");
  verEl.textContent = "";
  const verLink = document.createElement("a");
  verLink.href = "https://whoszoo.app/update-notes";
  verLink.target = "_blank";
  verLink.rel = "noopener";
  verLink.style.color = "inherit";
  verLink.textContent = "WhosZoo v" + APP_VERSION;
  verEl.appendChild(verLink);
  cpForm.classList.add("hidden");
  panelAdvanced.classList.add("hidden");
  panelAdvancedCaret.classList.remove("open");
  document.getElementById("settings-help-link").classList.add("hidden");
  _showInstallerDownloads(false);
  refreshInstallRow();
  const biometricBtn = document.getElementById("panel-biometric");
  biometricBtn.classList.remove("settings-action-row-unavailable");
  if (!window.PublicKeyCredential) {
    biometricBtn.style.display = "";
    biometricBtn.classList.add("settings-action-row-unavailable");
    biometricBtn.innerHTML = `${t("settings.fingerprint-unavailable")} <span class="settings-action-chevron">${t("settings.fingerprint-unavailable-badge")}</span>`;
  } else if (!localStorage.getItem(WEBAUTHN_KEY)) {
    biometricBtn.style.display = "";
    biometricBtn.innerHTML = `${t("settings.fingerprint-setup")} <span class="settings-action-chevron">→</span>`;
  } else {
    biometricBtn.style.display = "";
    biometricBtn.innerHTML = `${t("settings.fingerprint-unavailable")} <span class="settings-action-chevron">${t("settings.fingerprint-remove-badge")}</span>`;
  }
  panelChangePassphrase.innerHTML = `${t("settings.btn-change-passphrase")} <span class="settings-action-chevron">→</span>`;
  const helpAnchor = document.querySelector("#panel-main > a.settings-action-row");
  if (helpAnchor) helpAnchor.href = helpUrl("settings");
  for (const row of apikeyRows) { row.input.value = ""; row.status.textContent = ""; }
  loadApiKeyStatus();
  loadDailyCostCap();
  show(settingsScreen);
}

// Read the current daily-spend cap from the worker and populate the dropdown.
// Stored server-side (not localStorage) so all devices see the same cap.
// On first read (data.isDefault), pick $1 in the dropdown AND save it
// immediately so enforcement (which defaults to 0/disabled) aligns with what
// the UI displays. Without this write, the user would see "$1/day" but the
// worker would treat the cap as disabled until they explicitly interacted.
async function loadDailyCostCap() {
  if (!panelCostCap) return;
  try {
    const res = await api("/dailyCostCap", "GET");
    const data = await res.json();
    if (!data.ok) return;
    if (data.isDefault) {
      panelCostCap.value = "1";
      try { await api("/dailyCostCap", "POST", { cap: 1 }); } catch {}
      return;
    }
    const cap = data.cap;
    const opt = panelCostCap.querySelector(`option[value="${cap}"]`);
    panelCostCap.value = opt ? String(cap) : "1"; // fall back to $1 if value isn't in the preset list
  } catch { /* keep dropdown default */ }
}

panelCostCap?.addEventListener("change", async () => {
  const cap = parseFloat(panelCostCap.value);
  try {
    const res = await api("/dailyCostCap", "POST", { cap });
    const data = await res.json();
    if (!data.ok) { showToast(t("toast.cap-save-failed", { error: data.error || "unknown error" })); return; }
    showToast(cap === 0 ? t("toast.cap-disabled") : t("toast.cap-set", { n: cap }));
  } catch (err) {
    showToast(t("toast.cap-save-failed", { error: err.message }));
  }
});

// ---- Token Saver ----
function tokenSaverEnabled() {
  return localStorage.getItem(TOKEN_SAVER_KEY) !== "off";
}
panelTokenSaver.value = tokenSaverEnabled() ? "on" : "off";
panelTokenSaver.addEventListener("change", () => {
  localStorage.setItem(TOKEN_SAVER_KEY, panelTokenSaver.value);
});

// ---- Appearance ---- (theme.js applied the saved choice before the page was drawn)
const panelTheme = document.getElementById("panel-theme");
if (window.whoszooTheme) {
  panelTheme.value = window.whoszooTheme.get();
  panelTheme.addEventListener("change", () => window.whoszooTheme.set(panelTheme.value));
}

// ---- API Key Management ----
let _apikeyStatusTimers = {};

function setApiKeyStatus(row, msg, isError) {
  row.status.textContent = msg;
  row.status.style.color = isError ? "var(--red)" : "var(--text-dim)";
  clearTimeout(_apikeyStatusTimers[row.key]);
  _apikeyStatusTimers[row.key] = setTimeout(() => { row.status.textContent = ""; }, 4000);
}

async function loadApiKeyStatus() {
  try {
    const res = await api("/diagnostics", "GET");
    if (!res.ok) return;
    const data = await res.json();
    const keys = data.keys || {};
    const nameMap = { ANTHROPIC_API_KEY: "anthropic", ELEVENLABS_API_KEY: "elevenlabs" };
    for (const row of apikeyRows) {
      const info = keys[nameMap[row.key]];
      const hasOverride = info?.source === "app";
      row.clear.classList.toggle("hidden", !hasOverride);
      if (info && !hasOverride) {
        row.status.textContent = info.configured ? t("settings.apikey-source-setup") : t("settings.apikey-not-configured");
        row.status.style.color = info.configured ? "var(--text-dim)" : "var(--red)";
      } else if (hasOverride) {
        row.status.textContent = t("settings.apikey-source-app");
        row.status.style.color = "var(--text-dim)";
      }
    }
  } catch {}
}

for (const row of apikeyRows) {
  row.save.addEventListener("click", async () => {
    const value = row.input.value.trim();
    if (!value) { setApiKeyStatus(row, t("settings.apikey-enter-value"), true); return; }
    row.save.disabled = true;
    row.save.textContent = t("settings.apikey-btn-save-loading");
    try {
      const res = await api("/updateApiKey", "POST", { key: row.key, value });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Save failed");
      row.input.value = "";
      setApiKeyStatus(row, t("settings.apikey-saved"), false);
      row.clear.classList.remove("hidden");
    } catch (err) {
      setApiKeyStatus(row, err.message || "Save failed.", true);
    } finally {
      row.save.disabled = false;
      row.save.textContent = t("settings.apikey-btn-save");
    }
  });

  row.clear.addEventListener("click", async () => {
    row.clear.disabled = true;
    row.clear.textContent = t("settings.apikey-btn-clear-loading");
    try {
      const res = await api("/clearApiKey", "POST", { key: row.key });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Clear failed");
      row.clear.classList.add("hidden");
      setApiKeyStatus(row, t("settings.apikey-cleared"), false);
    } catch (err) {
      setApiKeyStatus(row, err.message || "Clear failed.", true);
    } finally {
      row.clear.disabled = false;
      row.clear.textContent = t("settings.apikey-btn-clear");
    }
  });
}

document.getElementById("panel-biometric").addEventListener("click", async () => {
  if (localStorage.getItem(WEBAUTHN_KEY)) {
    await removeBiometric();
  } else {
    localStorage.removeItem(WEBAUTHN_SKIP_KEY);
    await setupBiometric();
  }
});

async function setupBiometric() {
  const btn = document.getElementById("panel-biometric");
  btn.disabled = true;
  btn.innerHTML = `${t("settings.fingerprint-setup-loading")} <span class="settings-action-chevron"></span>`;
  try {
    const chalRes = await api("/webauthn-challenge", "POST", {});
    const { challenge } = await chalRes.json();
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge: waB64urlToBytes(challenge),
        rp: { name: "WhosWhoZoo", id: window.location.hostname },
        user: { id: crypto.getRandomValues(new Uint8Array(16)), name: "user", displayName: "WhosWhoZoo" },
        pubKeyCredParams: [{ alg: -7, type: "public-key" }],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" },
        timeout: 60000,
        attestation: "none"
      }
    });
    const publicKeyDer = credential.response.getPublicKey();
    if (!publicKeyDer) throw new Error("Could not read public key from device.");
    const res = await api("/webauthn-register", "POST", {
      credentialId:  waBytesToB64url(new Uint8Array(credential.rawId)),
      clientDataJSON: waBytesToB64url(new Uint8Array(credential.response.clientDataJSON)),
      publicKey:     waBytesToB64(new Uint8Array(publicKeyDer))
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Registration failed");
    localStorage.setItem(WEBAUTHN_KEY, waBytesToB64url(new Uint8Array(credential.rawId)));
    showToast(t("toast.fingerprint-enabled"));
    showSettingsPanel();
  } catch (err) {
    if (err.name !== "NotAllowedError") showToast(errorText(err) || "Setup failed.");
    showSettingsPanel();
  }
}

async function removeBiometric() {
  try {
    await api("/webauthn-remove", "POST", {});
    localStorage.removeItem(WEBAUTHN_KEY);
    showToast(t("toast.fingerprint-removed"));
    showSettingsPanel();
  } catch {
    showToast(t("toast.fingerprint-remove-failed"));
  }
}

panelSaveUrl.addEventListener("click", async () => {
  const url = panelUrl.value.trim().replace(/\/$/, "");
  if (!url) { showToast(t("toast.url-empty")); return; }
  panelSaveUrl.disabled = true;
  panelSaveUrl.textContent = t("settings.btn-test-save-loading");
  try {
    await fetch(url + "/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
  } catch {
    panelSaveUrl.disabled = false;
    panelSaveUrl.textContent = t("settings.btn-test-save");
    showToast(t("toast.url-unreachable"));
    return;
  }
  config = { url };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  panelSaveUrl.disabled = false;
  panelSaveUrl.textContent = t("settings.btn-test-save");
  showToast(t("toast.worker-url-saved"));
  show(chatScreen);
  settingsPanel.classList.add("hidden");
});

panelChangePassphrase.addEventListener("click", () => {
  panelMain.classList.add("hidden");
  cpForm.classList.remove("hidden");
  document.getElementById("settings-subtitle").textContent = t("settings.btn-change-passphrase");
  cpCurrent.value = "";
  cpNew.value = "";
  cpConfirm.value = "";
  setTimeout(() => cpCurrent.focus(), 100);
});

cpCancel.addEventListener("click", () => {
  cpForm.classList.add("hidden");
  panelMain.classList.remove("hidden");
  document.getElementById("settings-subtitle").textContent = t("settings.title");
});

cpSave.addEventListener("click", doChangePassphrase);
cpNew.addEventListener("keydown", e => { if (e.key === "Enter") cpConfirm.focus(); });
cpConfirm.addEventListener("keydown", e => { if (e.key === "Enter") doChangePassphrase(); });

async function doChangePassphrase() {
  const current = cpCurrent.value;
  const newPass = cpNew.value;
  const confirm = cpConfirm.value;
  if (!current) { showToast(t("toast.current-passphrase-required")); return; }
  if (!newPass || newPass.length < PASSPHRASE_MIN_LENGTH) { showToast(t("toast.new-passphrase-too-short")); return; }
  if (newPass !== confirm) { showToast(t("toast.new-passphrase-mismatch")); return; }

  cpSave.disabled = true;
  cpSave.textContent = t("everyday.cp-updating");
  try {
    const res = await api("/changePassword", "POST", { currentPassword: current, newPassword: newPass });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Update failed");
    saveSession(data.token, data.expiresAt);
    // Server invalidates webauthn_credential on password change — clear the
    // local hint so the login screen and settings panel reflect the new state.
    const hadBiometric = !!localStorage.getItem(WEBAUTHN_KEY);
    if (hadBiometric) {
      localStorage.removeItem(WEBAUTHN_KEY);
      const biometricBtn = document.getElementById("panel-biometric");
      if (biometricBtn && window.PublicKeyCredential) {
        biometricBtn.style.display = "";
        biometricBtn.innerHTML = `${t("settings.fingerprint-setup")} <span class="settings-action-chevron">→</span>`;
      }
    }
    cpForm.classList.add("hidden");
    panelMain.classList.remove("hidden");
    document.getElementById("settings-subtitle").textContent = t("settings.title");
    showToast(hadBiometric
      ? "Passphrase updated. Fingerprint unlock was removed — re-enroll if you want it back."
      : "Passphrase updated.");
  } catch (err) {
    showToast(errorText(err));
  } finally {
    cpSave.disabled = false;
    cpSave.textContent = t("cp.btn-update");
  }
}

document.getElementById("panel-back-btn").addEventListener("click", () => {
  settingsPanel.classList.add("hidden");
  show(chatScreen);
});

panelSignout.addEventListener("click", () => {
  settingsPanel.classList.add("hidden");
  lockApp();
  sessionStorage.removeItem("whoszoo_resume"); // intentional sign-out — don't resume
});

// cls-btn: tap = /cls (clear chat + context, hard reset), long-press 600ms = /r
// (drop conversation history, keep visible chat, soft reset). Both fire from
// the same button so the user has one mental model: "this is the reset button."
// The pressing class shows a left-to-right fill animation as the long-press
// counts down — visible feedback that something is happening.
let _clsLongPressTimer = null;
let _clsLongPressFired = false;

clsBtn.addEventListener("pointerdown", e => {
  if (e.button !== 0 && e.pointerType !== "touch") return;
  _clsLongPressFired = false;
  clsBtn.classList.add("pressing");
  _clsLongPressTimer = setTimeout(() => {
    _clsLongPressFired = true;
    clsBtn.classList.remove("pressing");
    if (navigator.vibrate) try { navigator.vibrate(15); } catch {} // mobile haptic
    sendMessage("/r", false, true);
    inputEl.focus();
  }, 600);
});

const _clsCancelLongPress = () => {
  if (_clsLongPressTimer) { clearTimeout(_clsLongPressTimer); _clsLongPressTimer = null; }
  clsBtn.classList.remove("pressing");
};
clsBtn.addEventListener("pointerup", _clsCancelLongPress);
clsBtn.addEventListener("pointerleave", _clsCancelLongPress);
clsBtn.addEventListener("pointercancel", _clsCancelLongPress);

clsBtn.addEventListener("click", e => {
  // Suppress the click that fires after a long-press completes.
  if (_clsLongPressFired) {
    _clsLongPressFired = false;
    e.preventDefault();
    return;
  }
  sendMessage("/cls", false, true);
  inputEl.focus();
});

// Three things get appended to the message list that are NOT .message.*
// elements, and all three were silently absent from copied transcripts. Each
// is app state rather than something anyone said, so each gets a marker line
// instead of a "Role: text" line. Their raw innerText is also unusable —
// every one of them carries <button> children whose labels concatenate onto
// the body ("Reset (/r)5 exchanges in · consider resetting..."), so the real
// text is pulled from a specific child where one exists.
//
// Left in English on purpose: "You"/"WhosWhoZoo"/"System" below are hardcoded
// too, so localizing only these would be the inconsistent choice.
function transcriptMarker(el) {
  if (el.classList.contains("context-divider")) return "--- Fresh start ---";
  if (el.classList.contains("context-warning")) {
    const txt = el.querySelector(".context-warning-text")?.innerText.trim();
    return `--- ${txt || "Context warning"} ---`;
  }
  if (el.classList.contains("archive-hint")) {
    // Either one or two buttons, depending on whether archive, cold storage,
    // or both were offered — join rather than lose which was on screen.
    const opts = [...el.querySelectorAll("button")].map(b => b.innerText.trim()).filter(Boolean);
    return `--- App offered: ${opts.join(" / ") || "a wider search"} ---`;
  }
  return null;
}

copyChatBtn.addEventListener("click", () => {
  // The three non-.message elements are in this selector so app state survives
  // into the transcript. Omitting them made a context reset structurally
  // impossible to copy — a pasted transcript read as one unbroken conversation
  // even though Claude had been handed a fresh context partway through — and
  // hid the archive/cold-storage offer, which appears precisely when the model
  // found nothing in active memory. Both actively mislead anyone debugging
  // from a paste; the reset did exactly that during the 2026-09-23
  // investigation into a record the model claimed not to find.
  // querySelectorAll returns document order no matter what order the selectors
  // are written in, so each lands in the right position on its own.
  const bubbles = messagesEl.querySelectorAll(
    ".message.user, .message.assistant, .message.system, .context-divider, .context-warning, .archive-hint"
  );
  if (!bubbles.length) { showToast(t("toast.nothing-to-copy")); return; }
  const lines = [];
  bubbles.forEach(el => {
    const marker = transcriptMarker(el);
    if (marker) { lines.push(marker); return; }
    const role = el.classList.contains("user") ? "You" : el.classList.contains("assistant") ? "WhosWhoZoo" : "System";
    const text = el.innerText.trim();
    if (text) lines.push(`${role}: ${text}`);
  });
  navigator.clipboard.writeText(lines.join("\n\n")).then(() => showToast(t("toast.conversation-copied"))).catch(() => showToast(t("toast.copy-failed")));
});

// ---- ☰ menu ----
// A short list for people who don't know the / commands. An item runs the
// same command a user could type (data-menu-cmd), opens My notes on a tab
// (data-menu-notes), opens a second list
// (data-menu-page), or prepares a command to finish typing (data-menu-prefill).
function showMenuPage(page) {
  appMenu.querySelectorAll("[data-page]").forEach((el) => el.classList.toggle("hidden", el.dataset.page !== page));
  appMenu.scrollTop = 0;
  appMenu.querySelector(`[data-page="${page}"] button`).focus();
}

function openAppMenu() {
  hideCmdSuggestions();
  appMenu.classList.remove("hidden");
  menuBtn.setAttribute("aria-expanded", "true");
  showMenuPage("main");
}

function closeAppMenu() {
  appMenu.classList.add("hidden");
  menuBtn.setAttribute("aria-expanded", "false");
}

menuBtn.addEventListener("click", () => {
  if (appMenu.classList.contains("hidden")) openAppMenu();
  else closeAppMenu();
});

appMenu.addEventListener("click", (e) => {
  const item = e.target.closest(".menu-item");
  if (!item) return;
  const { menuCmd, menuPage, menuPrefill, menuNotes } = item.dataset;
  if (menuPage) { showMenuPage(menuPage); return; }
  closeAppMenu();
  if (menuNotes) {
    openNotes(menuNotes);
  } else if (menuPrefill) {
    if (!inputEl.value.startsWith(menuPrefill)) inputEl.value = menuPrefill + inputEl.value;
    inputEl.focus();
    inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    inputEl.dispatchEvent(new Event("input"));
  } else if (menuCmd) {
    // Commands clear the input box as they start; put a half-typed message back.
    const draft = inputEl.value;
    sendMessage(menuCmd);
    if (draft) { inputEl.value = draft; inputEl.dispatchEvent(new Event("input")); }
  }
});

document.addEventListener("pointerdown", (e) => {
  if (!appMenu.classList.contains("hidden") && !e.target.closest("#app-menu, #menu-btn")) closeAppMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !appMenu.classList.contains("hidden")) { closeAppMenu(); menuBtn.focus(); }
});

settingsBtn.addEventListener("click", () => {
  if (session) showSettingsPanel();
  else showSetupScreen(config.url);
});

// ---- My notes (v1.9.25) ----
// Everything saved, in four tabs with one search. Reads the four active files
// (and, with 📦 on, their archives) as they are: no Claude call, and no record needs any particular layout.
// Dates, tags, photos and tasks are used when a record has them.
const NOTE_FILES = [["people.md", "tidy.group-people"], ["fragments.md", "tidy.group-fragments"], ["loops.md", "tidy.group-loops"], ["reflections.md", "tidy.group-reflections"]];
const NOTE_TAG_LIMIT = 12;
const notesView = document.getElementById("notes-view");
const notesSearch = document.getElementById("notes-search");
const notesTabs = document.getElementById("notes-tabs");
const notesTags = document.getElementById("notes-tags");
const notesList = document.getElementById("notes-list");
const notesBrowse = document.getElementById("notes-browse");
const notesDetail = document.getElementById("notes-detail");
const notesBody = document.getElementById("notes-body");
let _notes = null;        // { file: [note] } once loaded
let _notesTab = "people.md";
let _notesTag = "";
let _notesCurrent = null; // the note whose page is open
let _notesToken = {};     // a newer load, or closing, makes older ones stale

const notesOpen = () => !notesView.classList.contains("hidden");
const foldText = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Same folding as the worker's normKey(): it finds records by this, so notes
// whose titles fold alike must be told apart by their place in the file.
const titleKey = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f\u20d0-\u20ff\ufe00-\ufe0f]/g, "").replace(/[^\p{L}\p{M}\p{N}_\s]/gu, "").replace(/\s+/g, " ").trim().toLowerCase().normalize("NFC") || s.trim();
const todayISO = () => new Date().toLocaleDateString("en-CA");

function parseNotes(file, text) {
  const notes = [];
  const seen = new Map();
  let cur = null, fenced = false;
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const h = !fenced && line.match(/^\s*(#{1,2})\s+(?:👤\s*)?(.+?)\s*$/);
    if (h) {
      const key = titleKey(h[2]);
      const nth = seen.get(key) || 0;
      seen.set(key, nth + 1);
      cur = null;
      if (h[1] === "#") continue; // the file's own title, though the worker counts it
      cur = { file, title: h[2], lines: [], nth };
      notes.push(cur);
    } else if (cur) cur.lines.push(line);
  }
  for (const n of notes) {
    const field = (name) => {
      const l = n.lines.find((x) => new RegExp(`^\\s*[-–]\\s+${name}:`, "i").test(x));
      return l ? l.slice(l.indexOf(":") + 1).trim() : "";
    };
    n.repeated = seen.get(titleKey(n.title)) > 1;
    n.tags = field("Tags").split(",").map((x) => x.trim()).filter(Boolean);
    n.photos = n.lines.map((l) => l.match(/^\s*[-–]\s+Photo:\s*(\S.*)$/)).filter(Boolean).map((m) => m[1].trim());
    n.body = n.lines.filter((l) => !/^\s*[-–]\s+(?:Tags|Photo):/i.test(l) && !/^\s*###\s+Photos\s*$/i.test(l) && !/^\s*---\s*$/.test(l));
    const dated = file !== "people.md" && n.title.match(/^(\d{4}-\d{2}-\d{2})(?:\s+\d{2}:\d{2})?(?:\s*[-–—]\s*(\S.*))?$/);
    n.date = dated ? dated[1] : "";
    n.name = (dated && dated[2]) || n.title;
    if (file === "loops.md") {
      n.closed = /^(closed|resolved)$/i.test(field("Status"));
      n.due = (field("Due").match(/^\d{4}-\d{2}-\d{2}/) || [""])[0];
      n.tasks = n.lines.filter((l) => /^\s*[-–*]\s*\[[ xX]?\]/.test(l));
      n.about = field("Description");
    }
    n.find = foldText(n.title + "\n" + n.lines.join("\n"));
  }
  return notes;
}

function sortNotes(file, notes) {
  if (file === "people.md") return [...notes].sort((a, b) => a.name.localeCompare(b.name, _savedLang));
  const newest = [...notes].reverse(); // records are added at the end of the file
  if (file === "reflections.md") return newest.sort((a, b) => b.date.localeCompare(a.date));
  if (file === "loops.md") return newest.sort((a, b) => a.closed - b.closed || !!a.archived - !!b.archived || (a.due || "9").localeCompare(b.due || "9"));
  return newest;
}

function noteDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString(_savedLang === "en" ? "en-US" : _savedLang, { day: "numeric", month: "long", year: "numeric" });
}

const plainLine = (l) => l.replace(/^\s*#{3,}\s+/, "").replace(/\*\*(.+?)\*\*/g, "$1")
  .replace(/^(\s*)[-–*]\s*\[ ?\]/, "$1☐").replace(/^(\s*)[-–*]\s*\[[xX]\]/, "$1☑");

function noteStatus(n) {
  if (n.file !== "loops.md" || n.closed) return "";
  const today = todayISO();
  const parts = [];
  if (n.due) parts.push(n.due === today ? t("notes.due-today") : t(n.due < today ? "notes.overdue" : "notes.due", { date: noteDate(n.due) }));
  if (n.tasks.length) parts.push(t("notes.tasks-done", { done: n.tasks.filter((l) => /\[[xX]\]/.test(l)).length, total: n.tasks.length }));
  return parts.join(" · ");
}

function noteFace(n) {
  const face = document.createElement("span");
  face.className = "note-face";
  face.setAttribute("aria-hidden", "true");
  face.textContent = n.name.split(/\s+/).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();
  if (!n.photos.length) return face;
  const show = () => fetchPhotoObjectUrl(n.photos[0]).then((url) => {
    if (!url || !face.isConnected) return;
    const img = document.createElement("img");
    img.alt = "";
    img.onload = () => face.replaceChildren(img);
    img.src = url;
  });
  // Only the photos of rows on screen are fetched.
  if (typeof IntersectionObserver === "function") {
    const watch = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { watch.disconnect(); show(); } });
    watch.observe(face);
  } else setTimeout(show, 0);
  return face;
}

function noteRow(n) {
  const row = document.createElement("button");
  row.className = "note-row" + (n.file === "people.md" ? " note-person" : "") + (n.closed ? " note-closed" : "");
  const main = document.createElement("span");
  main.className = "note-main";
  const add = (cls, text) => {
    if (!text) return;
    const el = document.createElement("span");
    el.className = cls;
    el.textContent = text;
    main.appendChild(el);
  };
  add("note-title", n.name);
  if (n.file === "people.md") {
    row.appendChild(noteFace(n));
    add("note-text note-line", plainLine(n.body.find((l) => l.trim() && !/^\s*#{3,}\s/.test(l) && !/^\s*[-–]\s+Intent:/i.test(l)) || ""));
  } else if (n.file === "loops.md") {
    add("note-text note-line", n.about);
    add("note-status" + (n.due && n.due < todayISO() ? " note-late" : ""), noteStatus(n));
  } else {
    add("note-date", n.date ? noteDate(n.date) : "");
    add("note-text", n.body.filter((l) => l.trim()).slice(0, 8).map(plainLine).join("\n"));
  }
  if (n.archived) add("note-archived", "📦 " + t("notes.archived"));
  row.appendChild(main);
  row.addEventListener("click", () => openNote(n));
  return row;
}

function notesMessage(text, retry) {
  const p = document.createElement("p");
  p.className = "notes-message";
  p.textContent = text;
  notesList.replaceChildren(p);
  if (!retry) return;
  const b = document.createElement("button");
  b.className = "btn-secondary";
  b.textContent = t("error.btn-retry");
  b.addEventListener("click", retry);
  notesList.appendChild(b);
}

function notesGroup(label) {
  const h = document.createElement("div");
  h.className = "note-group";
  h.textContent = label;
  return h;
}

// Buttons from this person's own tags, most used first. No tags, no buttons.
function renderNoteTags(notes) {
  const tags = new Map(); // folded -> { label, count }
  for (const n of notes) {
    for (const key of new Set(n.tags.map(foldText))) {
      if (!tags.has(key)) tags.set(key, { label: n.tags.find((x) => foldText(x) === key), count: 0 });
      tags.get(key).count++;
    }
  }
  if (tags.size < 2) { _notesTag = ""; return; }
  const top = [...tags].sort((a, b) => b[1].count - a[1].count).slice(0, NOTE_TAG_LIMIT);
  if (!top.some(([key]) => key === _notesTag)) _notesTag = "";
  notesTags.replaceChildren(...[["", { label: t("notes.all") }], ...top].map(([key, { label }]) => {
    const b = document.createElement("button");
    b.setAttribute("aria-pressed", String(key === _notesTag));
    b.textContent = label;
    b.addEventListener("click", () => {
      const at = notesTags.scrollLeft;
      _notesTag = key;
      renderNotes();
      notesTags.scrollLeft = at;
      notesList.scrollTop = 0;
      notesTags.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    });
    return b;
  }));
}

function renderNotes() {
  const words = foldText(notesSearch.value).split(/\s+/).filter(Boolean);
  notesTabs.replaceChildren(...NOTE_FILES.map(([file, key]) => {
    const b = document.createElement("button");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(!words.length && file === _notesTab));
    b.textContent = t(key);
    b.addEventListener("click", () => {
      _notesTab = file;
      _notesTag = "";
      notesSearch.value = "";
      renderNotes();
      notesList.scrollTop = 0;
      notesTabs.querySelector('[aria-selected="true"]').focus();
    });
    return b;
  }));
  notesTags.replaceChildren();
  if (!_notes) return;
  if (words.length) {
    const out = [];
    for (const [file, key] of NOTE_FILES) {
      const hits = sortNotes(file, _notes[file]).filter((n) => words.every((w) => n.find.includes(w)));
      if (hits.length) out.push(notesGroup(t(key)), ...hits.map(noteRow));
    }
    if (out.length) notesList.replaceChildren(...out);
    else notesMessage(t("notes.no-match") + (archiveMode ? "" : "\n" + t("notes.archive-off")));
    return;
  }
  const notes = sortNotes(_notesTab, _notes[_notesTab]);
  renderNoteTags(notes);
  const shown = _notesTag ? notes.filter((n) => n.tags.some((x) => foldText(x) === _notesTag)) : notes;
  if (!shown.length) { notesMessage(t("notes.empty")); return; }
  const rows = shown.map(noteRow);
  const firstClosed = shown.findIndex((n) => n.closed);
  if (firstClosed >= 0) rows.splice(firstClosed, 0, notesGroup(t("notes.closed")));
  notesList.replaceChildren(...rows);
}

function openNote(n) {
  _notesCurrent = n;
  const title = document.createElement("h2");
  title.textContent = n.name;
  title.tabIndex = -1;
  const parts = [title];
  const line = (cls, text) => {
    if (!text) return;
    const d = document.createElement("div");
    d.className = cls;
    d.textContent = text;
    parts.push(d);
  };
  if (n.archived) line("note-archived", "📦 " + t("notes.archived"));
  line("note-date", n.date ? noteDate(n.date) : "");
  line("note-status", n.closed ? t("notes.closed") : noteStatus(n));
  if (n.photos.length) {
    const strip = document.createElement("div");
    strip.className = "photo-inline-strip";
    n.photos.forEach((fn, i) => {
      const b = document.createElement("button");
      b.className = "photo-thumb-wrap";
      const img = document.createElement("img");
      img.alt = n.name;
      fetchPhotoObjectUrl(fn).then((url) => { if (url) img.src = url; });
      b.appendChild(img);
      b.addEventListener("click", () => openLightbox(n.photos, i));
      strip.appendChild(b);
    });
    parts.push(strip);
  }
  let text = [];
  const flush = () => {
    const s = text.join("\n").trim();
    text = [];
    if (!s) return;
    const d = document.createElement("div");
    d.className = "note-full";
    renderWithLinks(d, s);
    parts.push(d);
  };
  for (const l of n.body) {
    const sub = l.match(/^\s*#{3,}\s+(.+?)\s*$/);
    if (!sub) { text.push(plainLine(l)); continue; }
    flush();
    const h = document.createElement("h3");
    h.textContent = sub[1];
    parts.push(h);
  }
  flush();
  line("note-tags", n.tags.join(" · "));
  notesBody.replaceChildren(...parts);
  notesBrowse.classList.add("hidden");
  notesDetail.classList.remove("hidden");
  notesBody.scrollTop = 0;
}

function closeNote() {
  _notesCurrent = null;
  notesBody.replaceChildren();
  notesDetail.classList.add("hidden");
  notesBrowse.classList.remove("hidden");
}

function notesStepBack() {
  if (!photoLightbox.classList.contains("hidden")) closeLightbox();
  else if (_notesCurrent) returnToNotesList();
  else { closeNotes(); menuBtn.focus(); }
}

async function loadNotes() {
  const token = _notesToken = {};
  if (!_notes) notesMessage(t("tidy.loading"));
  try {
    const loaded = {};
    // `file` says what kind of note it is; `path` is the file it is kept in.
    const read = async (file, archived) => {
      const path = (archived ? "archive_" : "") + file;
      const res = await api(`/getMemoryFile?filename=${path}`, "GET");
      if (res.status === 401) throw codedError("session_ended", "401 Unauthorized");
      if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
      return res.ok ? parseNotes(file, await res.text()).map((n) => Object.assign(n, { path, archived })) : [];
    };
    const withArchive = archiveMode > 0;
    await Promise.all(NOTE_FILES.map(async ([file]) => {
      // Archived ones first: lists run from the end, so active notes come on top.
      loaded[file] = (await Promise.all([withArchive ? read(file, true) : [], read(file, false)])).flat();
    }));
    if (token !== _notesToken) return;
    _notes = loaded;
    const at = notesList.scrollTop;
    renderNotes();
    notesList.scrollTop = at;
    if (!_notesCurrent) return;
    const same = _notes[_notesCurrent.file].find((n) => n.path === _notesCurrent.path && n.title === _notesCurrent.title && n.nth === _notesCurrent.nth);
    if (same) openNote(same);
    else closeNote();
  } catch (err) {
    if (token !== _notesToken) return;
    const said = t("notes.load-failed", { error: errorText(err) });
    if (_notes) showToast(said);
    else notesMessage(said, loadNotes);
  }
}

function openNotes(file) {
  _notesTab = file;
  _notesTag = "";
  notesSearch.value = "";
  closeNote();
  notesView.classList.remove("hidden");
  renderNotes();
  notesTabs.querySelector('[aria-selected="true"]').focus();
  return loadNotes();
}

function closeNotes() {
  _notesToken = {};
  _notes = null;
  closeNote();
  notesView.classList.add("hidden");
  notesSearch.value = "";
  notesList.replaceChildren();
  notesTags.replaceChildren();
}

function refreshNotes() {
  if (notesOpen()) loadNotes();
}

// The list keeps its place while a note is open; hiding it can lose the scroll.
let _notesListAt = 0;
notesList.addEventListener("scroll", () => { if (!_notesCurrent) _notesListAt = notesList.scrollTop; }, { passive: true });
function returnToNotesList() {
  const at = _notesListAt;
  closeNote();
  notesList.scrollTop = at;
}

notesSearch.addEventListener("input", () => { renderNotes(); notesList.scrollTop = 0; });
document.getElementById("notes-close").addEventListener("click", () => { closeNotes(); menuBtn.focus(); });
document.getElementById("notes-back").addEventListener("click", returnToNotesList);
document.getElementById("notes-edit").addEventListener("click", async () => {
  const n = _notesCurrent;
  if (!n) return;
  try {
    // Fetched fresh, so the save-time conflict check compares like with like.
    const nth = n.repeated ? `&occurrenceIndex=${n.nth}` : "";
    const res = await api(`/getMemoryFile?filename=${n.path}&section=${encodeURIComponent(n.title)}${nth}`, "GET");
    if (!res.ok) { showToast(t("tidy.could-not-load-record")); return; }
    const content = await res.text();
    if (_notesCurrent === n) showEditModal(n.title, n.path, content, null, n.repeated ? n.nth : null);
  } catch (err) { showToast(t("tidy.load-failed", { error: errorText(err) })); }
});
document.getElementById("notes-ask").addEventListener("click", () => {
  if (!_notesCurrent) return;
  const start = t("notes.ask-start", { title: _notesCurrent.title }) + " ";
  closeNotes();
  inputEl.value = start + inputEl.value;
  inputEl.focus();
  inputEl.setSelectionRange(start.length, start.length);
  inputEl.dispatchEvent(new Event("input"));
});
document.addEventListener("keydown", (e) => {
  // The photo, edit and delete windows sit on top and have their own Escape.
  if (e.key !== "Escape" || !notesOpen() || [photoLightbox, editModal, deleteModal].some((el) => !el.classList.contains("hidden"))) return;
  notesStepBack();
});

// ---- Session Start ----
// Scans every active memory file, not just people.md — photos have always been
// supported on reflections/fragments/loops end-to-end (upload, the edit-modal
// strip, /audit deep), but this cache only ever held people, so those records'
// photos never appeared as inline chat thumbnails. Archive/deep-archive tiers
// are deliberately excluded: chips are a "Claude just mentioned this record"
// affordance, and graduated records aren't in the live working set.
async function scanRecordPhotos() {
  _recordsWithPhotos = new Map();
  const files = ["people.md", "reflections.md", "fragments.md", "loops.md"];
  await Promise.all(files.map(async (file) => {
    try {
      const res = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}`, "GET");
      if (!res.ok) return;
      const text = await res.text();
      const parts = text.split(/\n(?=## )/);
      for (const part of parts) {
        if (!part.startsWith("## ")) continue;
        const nameMatch = part.match(/^## (.+)/);
        if (!nameMatch) continue;
        const filenames = [...part.matchAll(/\n[–-] Photo: (.+)/g)].map(m => m[1].trim());
        setRecordPhotos(file, nameMatch[1].trim(), filenames);
      }
    } catch {}
  }));
}

let _sessionStarting = false;
// Offer fingerprint unlock after a passphrase login (one of the start-up
// offers — see startSession).
function offerBiometric() {
  const offerMsg = appendMessage("system", t("everyday.bio-offer"));
  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-top:10px;";
  // Match the journal-restore banner sizing: padding 12px 16px / font 15px
  // brings both inline chat banners up to a ~44px tap target, consistent
  // with every other primary/secondary button across the app. flex:1 +
  // width:auto overrides .btn-primary/.btn-secondary's width:100% so they
  // share the row proportionally instead of one stomping the other.
  const enableBtn = document.createElement("button");
  enableBtn.className = "btn-primary";
  enableBtn.style.cssText = "flex:1;width:auto;padding:12px 16px;font-size:15px;";
  enableBtn.textContent = t("everyday.bio-enable");
  const skipBtn = document.createElement("button");
  skipBtn.className = "btn-secondary";
  skipBtn.style.cssText = "flex:1;width:auto;padding:12px 16px;font-size:15px;";
  skipBtn.textContent = t("everyday.bio-skip");
  enableBtn.onclick = () => { offerMsg.remove(); setupBiometric(); };
  skipBtn.onclick = () => { offerMsg.remove(); localStorage.setItem(WEBAUTHN_SKIP_KEY, "1"); };
  row.append(enableBtn, skipBtn);
  offerMsg.append(row);
}

// Previous login (and any export since) for passive security awareness:
// rows in the Since last time card.
async function showLastLogin() {
  try {
    const llRes = await api("/loginLog", "GET");
    const llData = await llRes.json();
    const all = llData.ok ? llData.logins : [];
    // Only session-establishing methods count as "a login". An export or
    // import happens inside a session that already exists, so showing one
    // as your last login would hide the very event worth noticing.
    const SESSION_METHODS = ["passphrase", "biometric", "setup", "recovery"];
    const realLogins = all.filter(l => SESSION_METHODS.includes(l.method));
    if (realLogins.length >= 2) {
      const prev = realLogins[1];
      const loc = [prev.city, prev.region, prev.country].filter(Boolean).join(", ");
      const parts = [t("chat.last-login", { time: _relativeTimeFrom(new Date(prev.at).getTime()) })];
      if (loc) parts.push(loc);
      if (prev.ua) parts.push(prev.ua);
      // History runs /security, the same as typing it (free, no Claude call).
      const history = sinceButton(t("since.history"), "since-history-btn", () => sendMessage("/security"));
      setSinceRow("login", sinceRow("🔐 " + parts.join(" · "), [history]));
    }
    // Surface any bulk-copy action that happened since the previous login.
    // This is the point of logging exports at all: an export run by someone
    // else at an unattended desk occurs *during* your own session, so it
    // would never show up as a login — you would only find it by going to
    // look. Entries newer than your previous login are the suspicious ones.
    if (realLogins.length >= 2) {
      const sinceAt = new Date(realLogins[1].at).getTime();
      const bulk = all.filter(l =>
        ["export", "export-plain", "import"].includes(l.method) &&
        new Date(l.at).getTime() > sinceAt);
      if (bulk.length) {
        const names = bulk.map(b => t(`security.method.${b.method}`)).join(", ");
        const alert = sinceRow(t("chat.bulk-since-login", { count: bulk.length, actions: names }));
        alert.classList.add("since-row-alert");
        setSinceRow("alert", alert);
      }
    }
  } catch {}
}

async function startSession(skipLoading = false) {
  if (_sessionStarting) return;
  _sessionStarting = true;
  _installHeld = true;
  if (!hasSpeechRecognition() && !useWhisper()) {
    convBtn.style.opacity = "0.35";
    convBtn.style.cursor = "not-allowed";
    convBtn.title = t("tooltip.voice-unsupported");
    convBtn.setAttribute("aria-label", t("tooltip.voice-unsupported"));
  }
  if (!skipLoading) {
    show(loadingScreen);
    loadingText.textContent = t("everyday.loading-starting");
  }
  const readyBadge = document.getElementById("ready-badge");
  readyBadge.textContent = t("everyday.loading");
  readyBadge.classList.remove("hidden");
  try {
    const res = await api("/healthz", "GET", null, true);
    if (res.status === 401) throw new Error("__auth__");
    const data = await res.json();
    if (!data.ok) throw new Error("Health check failed");
    const missing = data.files.filter(f => !f.ok).map(f => f.file);
    if (missing.length > 0) throw new Error(`Missing files: ${missing.join(", ")}`);
    if (data.totalBytes) {
      _archiveBytes = data.archiveBytes || 0;
      updateMemoryBadge(data.totalBytes);
    }
    updateDeepRecordBadge(data.deepRecordCount || 0);
    if (!skipLoading) {
      loadingText.textContent = t("everyday.loading-ready");
      await sleep(400);
      messages = [];
      messagesEl.innerHTML = "";
      _contextTokens = 0;
  _historyTokens = 0;
      show(chatScreen);
    } else {
      messages = [];
      messagesEl.innerHTML = "";
      _contextTokens = 0;
  _historyTokens = 0;
    }
    document.getElementById("ready-badge").classList.add("hidden");
    // At most ONE offer per visit (v1.9.16), in this order: restore an
    // interrupted journal > the new-user welcome card > fingerprint unlock >
    // install. The others wait for a later visit.
    _sinceStartup = true;
    const journalOffered = offerJournalDraftRestore();
    const wantBiometric = !!sessionStorage.getItem("whoszoo_offer_biometric");
    sessionStorage.removeItem("whoszoo_offer_biometric");
    shouldShowWelcomeCard().then(welcome => {
      welcome = welcome && !journalOffered; // still there next visit
      if (welcome) showWelcomeCard();
      const offer = journalOffered ? "journal" : welcome ? "welcome" : wantBiometric ? "biometric" : "install";
      if (offer === "biometric") offerBiometric();
      // Install is only offered once the user is actually in —
      // beforeinstallprompt often fires while the login screen is still up.
      _installHeld = offer !== "install";
      if (!_installHeld) showInstallBanner();
    });
    inputEl.focus();
    checkMemoryHealth();
    checkDailyBrief();
    checkPendingTransfer();
    checkNewVersion(true);
    scanRecordPhotos(); // fire-and-forget; chips appear after photos load
    showLastLogin();
  } catch (err) {
    _installHeld = false; // no offer was chosen; don't hold install for good
    if (err.message === "__auth__") {
      loadingText.textContent = t("everyday.loading-expired");
      loadingScreen.addEventListener("click", () => lockApp(), { once: true });
    } else {
      // Surface the actual error so we don't have to guess what failed.
      const msg = (err && err.message) ? err.message : String(err);
      loadingText.textContent = t("everyday.loading-failed", { error: msg });
      loadingScreen.addEventListener("click", startSession, { once: true });
    }
  } finally {
    _sessionStarting = false;
  }
}

// ---- Chat Mode ----
sendBtn.addEventListener("click", sendMessage);

// Long-press send button → history picker
let historyPressTimer = null;
let historyPicker = null;
let historyOutsideHandler = null;
function showHistoryPicker() {
  if (cmdHistory.length === 0) return;
  historyPicker = document.createElement("div");
  historyPicker.className = "history-picker";
  const title = document.createElement("div");
  title.className = "history-picker-title";
  title.textContent = t("everyday.history-recent");
  historyPicker.appendChild(title);
  cmdHistory.slice(0, 8).forEach((entry, i) => {
    const btn = document.createElement("button");
    btn.className = "history-picker-item";
    btn.textContent = entry;
    btn.addEventListener("click", () => {
      inputEl.value = entry;
      inputEl.style.height = "auto";
      inputEl.style.height = inputEl.scrollHeight + "px";
      cmdHistoryIdx = i;
      closeHistoryPicker();
      inputEl.focus();
    });
    historyPicker.appendChild(btn);
  });
  sendBtn.parentElement.style.position = "relative";
  sendBtn.parentElement.appendChild(historyPicker);
  // Outside-click closer: a document-level pointerdown that closes the picker
  // if the tap landed anywhere outside it. Was previously a transparent
  // backdrop element at z:199, but the picker is trapped inside .chat-screen's
  // stacking context (.screen has position:fixed → new stacking context), so
  // the backdrop ended up *on top of* the picker even though the picker's
  // z-index was higher locally. Every click hit the backdrop and closed the
  // picker before the item received the event. A document listener bypasses
  // the stacking problem entirely. The setTimeout defers attachment so the
  // long-press pointerdown that OPENS the picker doesn't immediately fire
  // the close handler on its own pointerup.
  setTimeout(() => {
    historyOutsideHandler = (e) => {
      if (!historyPicker) return;
      if (historyPicker.contains(e.target)) return;
      closeHistoryPicker();
    };
    document.addEventListener("pointerdown", historyOutsideHandler, true);
  }, 0);
}
function closeHistoryPicker() {
  if (historyPicker) { historyPicker.remove(); historyPicker = null; }
  if (historyOutsideHandler) {
    document.removeEventListener("pointerdown", historyOutsideHandler, true);
    historyOutsideHandler = null;
  }
}
sendBtn.addEventListener("pointerdown", e => {
  historyPressTimer = setTimeout(() => { historyPressTimer = null; showHistoryPicker(); }, 500);
});
sendBtn.addEventListener("pointerup", () => { clearTimeout(historyPressTimer); historyPressTimer = null; });
sendBtn.addEventListener("pointerleave", () => { clearTimeout(historyPressTimer); historyPressTimer = null; });
sendBtn.addEventListener("contextmenu", e => e.preventDefault());

inputEl.addEventListener("keydown", e => {
  // Autocomplete navigation
  if (!cmdSuggestions.classList.contains("hidden")) {
    const items = cmdSuggestions.querySelectorAll(".cmd-suggestion");
    if (e.key === "ArrowDown") {
      e.preventDefault();
      cmdActiveIdx = Math.min(cmdActiveIdx + 1, items.length - 1);
      updateActiveItem(); return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      cmdActiveIdx = Math.max(cmdActiveIdx - 1, -1);
      updateActiveItem(); return;
    }
    if (e.key === "Tab" || (e.key === "Enter" && cmdActiveIdx >= 0)) {
      e.preventDefault();
      const lower = inputEl.value.toLowerCase();
      const matches = COMMANDS.filter(c => c.cmd.startsWith(lower)).sort((a, b) => a.cmd.localeCompare(b.cmd));
      const idx = cmdActiveIdx >= 0 ? cmdActiveIdx : 0;
      if (matches[idx]) {
        inputEl.value = matches[idx].cmd;
        inputEl.dispatchEvent(new Event("input"));
      }
      hideCmdSuggestions(); return;
    }
    if (e.key === "Escape") { hideCmdSuggestions(); return; }
    if (e.key === "Enter" && cmdActiveIdx < 0) { hideCmdSuggestions(); }
  }
  // Enter sends on a desktop (Shift+Enter for a newline). On a touch device
  // Enter inserts a newline and the send button is the only way to send: a
  // soft keyboard has no practical Shift key, so Enter-to-send left NO way to
  // type a second line at all. The textarea and its auto-grow below were
  // therefore unreachable on the platform this app is mobile-first for.
  // Matches the convention of every mobile chat app.
  //
  // (pointer: coarse) asks about the PRIMARY pointer, so a touchscreen laptop
  // with a mouse still counts as a desktop and keeps Enter-to-send.
  if (e.key === "Enter" && !e.shiftKey && !isTouchPrimary()) { e.preventDefault(); sendMessage(); }
  // Terminal-style history navigation — only when suggestions hidden and input is single-line
  if ((e.key === "ArrowUp" || e.key === "ArrowDown") && cmdSuggestions.classList.contains("hidden") && !inputEl.value.includes("\n")) {
    if (cmdHistory.length === 0) return;
    e.preventDefault();
    if (e.key === "ArrowUp") {
      if (cmdHistoryIdx === -1) cmdHistoryDraft = inputEl.value;
      cmdHistoryIdx = Math.min(cmdHistoryIdx + 1, cmdHistory.length - 1);
    } else {
      cmdHistoryIdx = Math.max(cmdHistoryIdx - 1, -1);
    }
    inputEl.value = cmdHistoryIdx === -1 ? cmdHistoryDraft : cmdHistory[cmdHistoryIdx];
    inputEl.style.height = "auto";
    inputEl.style.height = inputEl.scrollHeight + "px";
    inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
  }
});
inputEl.addEventListener("input", () => {
  inputEl.style.height = "auto";
  inputEl.style.height = inputEl.scrollHeight + "px";
  inputEl.scrollTop = inputEl.scrollHeight;
  updateCmdSuggestions();
});

// Consume an SSE stream from /chat, rendering text chunks as they arrive.
// Returns { fullText, usage, replyEl, error, aborted }.
async function consumeChatStream(res, thinkingEl) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let replyEl = null;
  let fullText = "";
  let usage = {};
  let streamError = null;
  let aborted = false;
  let cut = false; // the reply hit the length limit

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const blocks = buf.split("\n\n");
      buf = blocks.pop() ?? "";
      for (const block of blocks) {
        const dataLine = block.split("\n").find(l => l.startsWith("data: "));
        if (!dataLine) continue;
        let ev; try { ev = JSON.parse(dataLine.slice(6)); } catch { continue; }

        if (ev.t === "d") {
          fullText += ev.v;
          // Strip partial opening tag at chunk boundary to avoid flash of "<memory-wr".
          // The function_call/tool_call/invoke cuts handle Claude's occasional drift to
          // XML-tool-call envelopes instead of <memory-write> (see parseResponse's own
          // comment) — without these, a whole turn's raw JSON streams visibly into the
          // chat bubble character-by-character before parseResponse ever gets a chance
          // to hide it at stream end, which is exactly what a real user report described
          // ("it gives me json script") and is needlessly alarming even though the write
          // proposal itself still parses correctly once the stream completes.
          const displayText = fullText
            .split("<memory-write>")[0]
            .split("<disambiguation>")[0]
            .split("<sources>")[0]
            .split("<compact-request>")[0]
            .split("<function_call")[0]
            .split("<tool_call")[0]
            .split("<invoke")[0]
            // Same envelope, but seen in production with the opening "<"
            // missing, which none of the tag cuts above catch.
            .split(/\binvoke\s+name\s*=/i)[0]
            .replace(/<[^>]*$/, "")
            .trimEnd();
          if (displayText) {
            if (!replyEl) {
              thinkingEl.remove();
              replyEl = document.createElement("div");
              replyEl.className = "message assistant";
              messagesEl.appendChild(replyEl);
            }
            replyEl.textContent = displayText;
            messagesEl.scrollTop = messagesEl.scrollHeight;
          }
        } else if (ev.t === "z") {
          fullText = ev.v;
          usage = ev.u || {};
          cut = !!ev.cut;
        } else if (ev.t === "e") {
          streamError = ev.v || "Stream error";
        }
      }
    }
  } catch (err) {
    if (err.name === "AbortError") {
      aborted = true;
    } else {
      streamError = err.message || "Stream interrupted";
    }
    // Clean up partial rendering so the DOM and messages[] don't desync
    if (replyEl) { replyEl.remove(); replyEl = null; }
  }

  // #2: t:"e" events also leave partial bubble — clean up here too
  if (streamError && replyEl) { replyEl.remove(); replyEl = null; }

  return { fullText, usage, replyEl, error: streamError, aborted, cut };
}

async function sendMessage(text, brief = false, silent = false) {
  let userText = typeof text === "string" ? text : inputEl.value.trim();
  if (!userText && !pendingAttachments.length) return;
  _sinceStartup = false;
  if (userText && (cmdHistory.length === 0 || cmdHistory[0] !== userText)) cmdHistory.unshift(userText);
  if (cmdHistory.length > 50) cmdHistory.length = 50;
  cmdHistoryIdx = -1;
  cmdHistoryDraft = "";

  // /cls — clear chat history without reloading memory
  if (userText.trim().toLowerCase() === "/cls" || userText.trim().toLowerCase() === "cls") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    messages = [];
    _contextTokens = 0;
  _historyTokens = 0;
    attachmentsInHistory = [];
    pendingRecallContext = null;
    updateContextAttachBar();
    updateVaultBar();
    updateMemoryBadge(_workingBytes);
    // An export/import since your last login is a security warning, not
    // chat: it survives clearing until you dismiss it with ✕.
    const keepAlert = sinceCard(false)?.querySelector('.since-row[data-row="alert"]');
    messagesEl.innerHTML = "";
    if (keepAlert) setSinceRow("alert", keepAlert);
    appendMessage("system", t("chat.cleared"));
    checkPendingTransfer(); // starting fresh: offer a conversation waiting from another device
    return;
  }

  // /l — lock app immediately
  if (userText.trim().toLowerCase() === "/l") {
    lockApp();
    return;
  }

  // /r — reset context only (chat log stays visible)
  if (userText.trim().toLowerCase() === "/r") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    resetContext();
    checkPendingTransfer(); // starting fresh: offer a conversation waiting from another device
    return;
  }

  // Echo slash commands into chat history (except /cls, /r, silent badge invocations)
  if (userText.trim().startsWith("/") && !brief && !silent) {
    appendMessage("user", userText.trim());
  }

  // /diagnostics — system health check
  if (userText.trim().toLowerCase() === "/diagnostics") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    try {
      const res = await api("/diagnostics", "GET");
      const d = await res.json();
      if (!d.ok) throw new Error(d.error || "Failed");
      const bar = n => "█".repeat(Math.round(n / 5)) + "░".repeat(20 - Math.round(n / 5)) + ` ${n}%`;
      const lines = [
        "System Diagnostics",
        "",
        "Memory files:",
      ];
      for (const f of d.memory) {
        const kb = (f.bytes / 1024).toFixed(1);
        lines.push(`  ${f.file.padEnd(18)} ${String(f.tokens).padStart(6)} tokens  (${kb} KB)`);
      }
      lines.push(`  ${"TOTAL".padEnd(18)} ${String(d.tokenBudget.used).padStart(6)} tokens  / ${d.tokenBudget.cap.toLocaleString()} cap`);
      lines.push(`  Context window used: ${bar(d.tokenBudget.pct)}`);
      if (d.archive && d.archiveBudget) {
        const hasArchive = d.archive.some(f => f.bytes > 0);
        lines.push("");
        lines.push("Archive files (loaded only when 📦 is on):");
        if (hasArchive) {
          for (const f of d.archive) {
            if (f.bytes > 0) {
              const kb = (f.bytes / 1024).toFixed(1);
              lines.push(`  ${f.file.padEnd(22)} ${String(f.tokens).padStart(6)} tokens  (${kb} KB)`);
            }
          }
          lines.push(`  ${"ARCHIVE TOTAL".padEnd(22)} ${String(d.archiveBudget.tokens).padStart(6)} tokens`);
          lines.push(`  If archive enabled:  ${bar(d.archiveBudget.combinedPct)}`);
        } else {
          lines.push("  (empty — nothing archived yet)");
        }
      }
      if (d.deepArchive && d.deepArchiveBudget) {
        const hasDeep = d.deepArchive.some(f => f.bytes > 0);
        lines.push("");
        lines.push("Vault files (use /recall to search):");
        if (hasDeep) {
          for (const f of d.deepArchive) {
            if (f.bytes > 0) {
              const kb = (f.bytes / 1024).toFixed(1);
              lines.push(`  ${f.file.padEnd(26)} ${String(f.tokens).padStart(6)} tokens  (${kb} KB)`);
            }
          }
          lines.push(`  ${"DEEP TOTAL".padEnd(26)} ${String(d.deepArchiveBudget.tokens).padStart(6)} tokens`);
        } else {
          lines.push("  (empty — nothing in the vault yet)");
        }
      }
      // Track-aware suggestions section — only when at least one threshold crossed
      const _h = _memoryHealth(d);
      if (_h.tier !== "ok") {
        lines.push("");
        lines.push("💡 Suggestions");
        lines.push("");
        if (_h.track === "A") {
          // Single-file detection: if one active file dominates, point at it specifically
          const dominant = d.memory.find(f => f.pct >= 70);
          if (dominant) {
            const fileBase = dominant.file.replace(".md", "");
            lines.push(`  Active is large (${dominant.file} at ${dominant.pct}% of budget alone)`);
            lines.push(`    → /compact-review ${fileBase}  — shrink the largest records`);
            lines.push(`    → /browse ${fileBase}  — see all records sorted by size`);
            lines.push("");
          }
          lines.push(`  Combined is rising (${_h.combinedPct}% with archive)`);
          lines.push(`    → /archive-review  — AI surfaces candidates to archive`);
          lines.push(`    → /edit [name] then tap → Archive  — move one record manually`);
        } else if (_h.track === "AB") {
          lines.push(`  Both tiers are growing (${_h.activeK}K active + ${_h.archiveK}K archive · ${_h.combinedPct}% combined)`);
          lines.push(`    → /archive-review  — move records active → archive`);
          lines.push(`    → /deep-review  — move records archive → vault`);
          lines.push(`    → /browse archive people  — see archived records by size`);
          lines.push("");
          lines.push(`  Curious about the vault?`);
          lines.push(`    → /recall [name or topic]  — search the vault from chat`);
        } else {
          lines.push(`  Combined memory at ${_h.combinedPct}% — Claude's window is limited`);
          lines.push(`    → /deep-review  — AI surfaces archive records to move down`);
          lines.push(`    → /browse archive  — see archived records sorted by size`);
          lines.push(`    → /edit [name] then tap → Vault  — move one record manually`);
          lines.push(`    → /restore [name]  — pull something back if you change your mind`);
        }
      }

      lines.push("");
      lines.push("Cost log:");
      lines.push(`  Days tracked: ${d.costLog.entries}   Last entry: ${d.costLog.lastEntry || "none"}`);
      if (d.costLog.trackingErrors > 0) lines.push(`  ⚠ Tracking errors logged: ${d.costLog.trackingErrors}`);
      else lines.push("  Tracking: OK");
      lines.push("");
      lines.push("API keys:");
      const keyFmt = (label, ok, desc, hint) => {
        const left = `  ${label}  ${ok ? "✓" : "✗ MISSING"}  ${desc.padEnd(36)}`;
        return hint ? left + " ·  " + hint : left.trimEnd();
      };
      lines.push(keyFmt("Anthropic:  ", d.keys.anthropic?.configured,  "Claude AI (chat + memory analysis)", d.keys.anthropicHint));
      lines.push(keyFmt("ElevenLabs: ", d.keys.elevenlabs?.configured, "Brittney + Callum voices (optional)", d.keys.elevenLabsHint));
      lines.push(keyFmt("Voice:      ", d.voice?.aiConnected,          "Cloudflare AI: Asteria, Orion, voice-to-text", d.voice?.aiConnected ? "" : "re-run the update at whoszoo.app/setup"));
      if (d.voice?.aiConnected && d.voiceUsage) lines.push(...voiceUsageLines(d.voiceUsage));
      if (d.recentErrors.length > 0) {
        lines.push("");
        lines.push(`Recent errors (${d.recentErrors.length}):`);
        for (const e of d.recentErrors) lines.push(`  ${e.ts.slice(0, 19).replace("T", " ")}  [${e.fn}]  ${e.msg}`);
      }
      // Append today's cost inline
      try {
        const cRes = await api("/costs?date=" + new Date().toLocaleDateString("en-CA"), "GET");
        const cData = await cRes.json();
        if (cData.ok) {
          lines.push("");
          lines.push(`Today's spend: $${cData.today.cost.toFixed(3)}  (${cData.today.requests} requests) · Week: $${cData.week.cost.toFixed(3)}  — /costs for full breakdown`);
        }
      } catch {}
      lines.push("");
      lines.push(`WhosWhoZoo v${APP_VERSION} · Built by Hans Reno`);
      lines.push("Stack: Cloudflare Workers · KV · Workers AI (voice) · Claude API · ElevenLabs (optional)");
      appendMessage("system", lines.join("\n"));
    } catch (err) {
      appendMessage("system", `Diagnostics failed: ${errorText(err)}`);
    }
    return;
  }

  // /transfer — hand this conversation to another device
  if (userText.trim().toLowerCase() === "/transfer") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    await sendTransfer();
    return;
  }

  // /voice-debug — hidden diagnostic toggle (not in COMMANDS; English only).
  // Shows a status line under the voice orb: mic level, recogniser events, reply playback.
  if (userText.trim().toLowerCase() === "/voice-debug") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const on = !voiceDebugOn();
    try { if (on) localStorage.setItem(VOICE_DEBUG_KEY, "1"); else localStorage.removeItem(VOICE_DEBUG_KEY); } catch {}
    if (!on) vdbgReset();
    appendMessage("system", on
      ? "Voice diagnostics ON — a status line now shows under the orb in voice mode. Type /voice-debug again to turn it off."
      : "Voice diagnostics OFF.");
    return;
  }

  // /security — recent login history
  if (userText.trim().toLowerCase() === "/security") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    try {
      const res = await api("/loginLog", "GET");
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "failed");
      const lines = [t("security.title")];
      if (!data.logins.length) {
        lines.push("  " + t("security.none"));
      } else {
        for (const e of data.logins) {
          const dt = new Date(e.at);
          const _lang = localStorage.getItem(LANG_KEY) || "en";
          const dateStr = dt.toLocaleString(_lang === "en" ? "en-US" : _lang, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
          const loc = [e.city, e.region, e.country].filter(Boolean).join(", ");
          // t() falls back to the key itself when a key is missing, so compare
          // against the key to detect that and show the raw method instead of
          // a literal "security.method.whatever" in the log.
          const _mKey = `security.method.${e.method}`;
          const _mLabel = t(_mKey);
          const methodLabel = _mLabel === _mKey ? e.method : _mLabel;
          lines.push(`  ${dateStr}  ·  ${loc || t("security.unknown-location")}  ·  ${e.ua}  ·  ${methodLabel}`);
        }
        lines.push("");
        lines.push(t(data.logins.length === 1 ? "security.count-one" : "security.count-many", { n: data.logins.length }));
      }
      appendMessage("system", lines.join("\n"));
    } catch (err) {
      appendMessage("system", t("security.load-failed", { error: errorText(err) }));
    }
    return;
  }

  // /export — download encrypted backup — requires passphrase confirmation.
  // The export password entered in the modal below is chosen at export time,
  // so it protects the file afterwards but gates nothing: whoever runs the
  // export picks it. The passphrase check is what actually gates the export.
  if (userText.trim().toLowerCase() === "/export") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    showReauthGate("export", () => {
      exportPwEl.value = "";
      exportPw2El.value = "";
      exportModalErrorEl.classList.add("hidden");
      exportModal.classList.remove("hidden");
      setTimeout(() => exportPwEl.focus(), 50);
    });
    return;
  }

  // /export-plain — download plain-text zip (unencrypted) — requires passphrase
  if (userText.trim().toLowerCase() === "/export-plain") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    showReauthGate("export-plain", () => {
      exportZipInput.value = "";
      exportZipConfirm.disabled = true;
      exportZipError.classList.add("hidden");
      exportZipModal.classList.remove("hidden");
      setTimeout(() => exportZipInput.focus(), 50);
    });
    return;
  }

  // /import-contacts — import from .vcf (vCard) or .csv
  if (userText.trim().toLowerCase() === "/import-contacts") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    document.getElementById("import-contacts-input").value = "";
    document.getElementById("import-contacts-input").click();
    return;
  }

  // /import — restore from encrypted backup — requires passphrase
  if (userText.trim().toLowerCase() === "/import") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    dismissWelcomeCard();
    showReauthGate("import", () => {
      importFileInput.value = "";
      importFileInput.click();
    });
    return;
  }

  // /reset — wipe all memory files to blank templates
  if (userText.trim().toLowerCase() === "/reset") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    resetAccessKey.value = "";
    resetConfirmWord.value = "";
    resetNewName.value = "";
    resetError.classList.add("hidden");
    resetConfirmBtn.disabled = true;
    resetConfirmBtn.textContent = t("modal.btn-reset-confirm");
    resetModal.classList.remove("hidden");
    setTimeout(() => resetAccessKey.focus(), 50);
    return;
  }

  // /help — list available commands
  if (userText.trim().toLowerCase() === "/help" || userText.trim().toLowerCase() === "help") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const helpMsg = appendMessage("system", [
      t("help.summary-intro"),
      "",
      t("help.most-useful"),
      ...["edit", "references", "archive", "recall", "costs", "cls"].map(k => "  " + t(`help.line-${k}`)),
      "",
      t("help.no-internet"),
    ].join("\n"));
    const helpLink = document.createElement("a");
    helpLink.href = helpUrl("app");
    helpLink.textContent = t("help.full-link");
    helpLink.style.cssText = "display:block;margin-top:8px;color:var(--violet);font-size:0.85em;";
    helpMsg.appendChild(helpLink);
    return;
  }

  // /mnemonic [name[: custom text]?]
  const mnemonicMatch = userText.trim().match(/^\/?mnemonic(?:\s+(.+))?$/i);
  if (mnemonicMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    const raw = mnemonicMatch[1] ? mnemonicMatch[1].trim() : null;
    let msg;
    if (!raw) {
      msg = "I'd like to create a mnemonic for someone. Please ask me who.";
    } else {
      const colonIdx = raw.indexOf(":");
      if (colonIdx !== -1) {
        const name = raw.slice(0, colonIdx).trim();
        const text = raw.slice(colonIdx + 1).trim();
        msg = `Save this as ${name}'s mnemonic exactly as written: "${text}"`;
      } else {
        msg = `Create mnemonic options for ${raw}`;
      }
    }
    await sendMessage(msg);
    return;
  }

  // /memory-game
  if (userText.trim().match(/^\/?memory-game$/i)) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    const _gameHints = [
      "Start with someone from the second half of my people list.",
      "Lead with a relationship question, not a name-recall question.",
      "Pick someone whose entry has a lot of detail and start with a specific fact question.",
      "Start with a timeline question — ask about a recent interaction.",
      "Begin with someone I might not think of immediately — not the most prominent person.",
      "Lead with a context question: ask where or how I met someone.",
      "Start with someone whose Mnemonic subsection you can use for the first question.",
    ];
    const _gameHint = _gameHints[Math.floor(Math.random() * _gameHints.length)];
    await sendMessage(`Let's play a memory game. Start quizzing me on the people in my memory. ${_gameHint}`);
    return;
  }

  // /costs — show cost summary
  if (userText.trim().toLowerCase() === "/costs") {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    try {
      const res = await api("/costs?date=" + new Date().toLocaleDateString("en-CA"), "GET");
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Failed");
      const fmt = n => `$${n.toFixed(3)}`;
      const lines = [
        `Today (${data.today.date}):   ${data.today.requests} requests · ${fmt(data.today.cost)}`,
        `This week:   ${data.week.requests} requests · ${fmt(data.week.cost)}`,
      ];
      if (data.log.length > 1) {
        lines.push("");
        for (const d of data.log) {
          const label = d.date === data.today.date ? "today     " : d.date;
          lines.push(`  ${label}  ${String(d.requests).padStart(3)} req · ${fmt(d.cost)}`);
        }
      }
      lines.push("", "Claude API costs only. Voice runs on Cloudflare's free daily AI allowance; ElevenLabs voices, if used, are billed by ElevenLabs.");
      appendMessage("system", lines.join("\n"));
    } catch (err) {
      appendMessage("system", `Could not load costs: ${errorText(err)}`);
    }
    return;
  }

  // /audit [scope?] | /audit deep [scope?] | /audit ignored
  const auditMatch = userText.trim().match(/^\/?audit(?:\s+(deep|ignored|active|archived|all))?(?:\s+(active|archived|all))?$/i);
  if (auditMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    const arg1 = (auditMatch[1] || "").toLowerCase();
    const arg2 = (auditMatch[2] || "").toLowerCase();
    if (arg1 === "ignored") {
      runAuditIgnored();
      return;
    }
    // When no explicit scope is given, the audit respects the Archive toggle:
    // toggle OFF → "active" only; toggle ON → "archived" (active + archive).
    // This keeps the audit consistent with what the user can SEE in the toggle.
    // Explicit flags (active / archived / all) override the toggle.
    const defaultScope = archiveMode > 0 ? "archived" : "active";
    if (arg1 === "deep") {
      const scope = arg2 || defaultScope;
      runAuditDeepWithConfirmation(scope);
      return;
    }
    const scope = (arg1 && ["active","archived","all"].includes(arg1)) ? arg1 : defaultScope;
    runAuditQuick(scope);
    return;
  }

  // /archive-review ignored — view dismissed archive-review candidates
  // (subcommand form, mirrors /audit ignored). The old /archive-ignored
  // command stays as a silent alias below for back-compat.
  if (userText.trim().match(/^\/?archive-review\s+ignored$/i)) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    runReviewIgnoredList({
      title: t("tidy.archive-ignored-title"),
      listEndpoint: "/archiveDismissed",
      undismissEndpoint: "/archiveUndismiss",
      pruneEndpoint: "/archivePrune",
      emptyHint: t("tidy.archive-ignored-empty"),
    });
    return;
  }

  // /archive-review [file?] [deep?] [context?]
  const archiveReviewMatch = userText.trim().match(/^\/?archive-review(?:\s+(people|loops|reflections|fragments))?(?:\s+(deep))?(?:\s+(.+))?$/i);
  if (archiveReviewMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const fileArg = archiveReviewMatch[1];
    const isDeep = !!archiveReviewMatch[2];
    const context = archiveReviewMatch[3] || null;
    const fileMap = { people: "people.md", loops: "loops.md", reflections: "reflections.md", fragments: "fragments.md" };
    const targetFile = fileArg ? fileMap[fileArg.toLowerCase()] : null;
    const label = [targetFile || t("tidy.label-all-files"), isDeep ? t("tidy.label-deep") : "", context ? `"${context}"` : ""].filter(Boolean).join(" · ");
    startReview("archive", t("tidy.analyzing", { label }), () => runArchiveReview(targetFile, isDeep, context));
    return;
  }

  // /deep-review ignored — view dismissed deep-review candidates (subcommand form).
  if (userText.trim().match(/^\/?deep-review\s+ignored$/i)) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    runReviewIgnoredList({
      title: t("tidy.deep-ignored-title"),
      listEndpoint: "/deepDismissed",
      undismissEndpoint: "/deepUndismiss",
      pruneEndpoint: "/deepPrune",
      emptyHint: t("tidy.deep-ignored-empty"),
    });
    return;
  }

  // /deep-review [file?] [context?] — AI suggests candidates for deep archive from long-term tier
  const deepReviewMatch = userText.trim().match(/^\/?deep-review(?:\s+(people|loops|reflections|fragments))?(?:\s+(.+))?$/i);
  if (deepReviewMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const fileArg = deepReviewMatch[1];
    const context = deepReviewMatch[2] || null;
    const label = [fileArg ? `archive_${fileArg}` : t("tidy.label-all-archive"), context ? `"${context}"` : ""].filter(Boolean).join(" · ");
    startReview("deep", t("tidy.analyzing-cold", { label }), () => runDeepReview(fileArg || null, context));
    return;
  }

  // /restore [query] [active?] — restore a record from archive or deep archive back to active memory
  // Searches both archive and deep archive tiers
  const restoreMatch = userText.trim().match(/^\/?restore\s+(.+?)(\s+active)?$/i);
  if (restoreMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const query = restoreMatch[1].trim();
    appendMessage("system", t("tidy.searching-archived", { query }));
    try {
      const qp = `/findSections?query=${encodeURIComponent(query)}&titleOnly=true&scope=allarchived`;
      const res = await api(qp, "GET");
      const data = await res.json();
      if (!data.ok || !data.results.length) {
        appendMessage("system", t("tidy.no-archived-match", { query }));
        return;
      }
      const msgEl = appendMessage("system", t(data.results.length === 1 ? "tidy.found-restore-one" : "tidy.found-restore-many", { n: data.results.length, query }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => {
        const isDeep = r.file.startsWith("deeparchive_");
        const item = document.createElement("div");
        item.className = "delete-result-btn restore-result-item";
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");
        item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); item.click(); } });
        const tierLabel = isDeep ? t("tidy.tier-cold") : t("tidy.tier-archive");
        item.innerHTML = `<span class="delete-result-file">${escapeHtml(r.file)} <span style="font-size:0.75em;opacity:0.7">[${escapeHtml(tierLabel)}]</span></span> › <span class="delete-result-section">${escapeHtml(r.section)}</span><span class="delete-result-preview">${escapeHtml(r.preview)}</span>`;
        item.addEventListener("click", async () => {
          if (item.classList.contains("delete-result-done") || item.querySelector(".archive-expand")) return;
          const liveFileMap = {
            "archive_people.md": "people.md", "archive_loops.md": "loops.md",
            "archive_reflections.md": "reflections.md", "archive_fragments.md": "fragments.md",
            "deeparchive_people.md": "people.md", "deeparchive_loops.md": "loops.md",
            "deeparchive_reflections.md": "reflections.md", "deeparchive_fragments.md": "fragments.md",
          };
          const destFile = liveFileMap[r.file] || r.file;
          const expand = document.createElement("div");
          expand.className = "archive-expand";
          expand.innerHTML = `<div class="archive-expand-content">${escapeHtml(t("tidy.loading"))}</div><div class="archive-confirm-row"><span class="archive-confirm-label">${escapeHtml(t("tidy.restore-to-file", { file: destFile }))}</span><button class="archive-yes-btn">${escapeHtml(t("tidy.restore"))}</button><button class="archive-no-btn">${escapeHtml(t("modal.btn-cancel"))}</button></div>`;
          item.appendChild(expand);
          try {
            const cr = await api(`/getMemoryFile?filename=${encodeURIComponent(r.file)}&section=${encodeURIComponent(r.section)}`, "GET");
            expand.querySelector(".archive-expand-content").textContent = cr.ok ? await cr.text() : t("everyday.load-failed");
          } catch {
            expand.querySelector(".archive-expand-content").textContent = t("everyday.load-failed");
          }
          expand.querySelector(".archive-yes-btn").addEventListener("click", async (e) => {
            e.stopPropagation();
            expand.remove();
            try {
              const endpoint = isDeep ? "/restoreFromDeep" : "/restoreFromArchive";
              const payload = { filename: r.file, section: r.section };
              const res = await api(endpoint, "POST", payload);
              const d = await res.json();
              if (d.ok) {
                const fromTier = isDeep ? t("tidy.from-cold") : t("tidy.from-archive");
                appendMessage("system", t("tidy.restored-from", { section: r.section, from: fromTier, to: d.restoredTo }));
                item.classList.add("delete-result-done");
                if (isDeep) refreshDeepBadge();
              } else {
                appendMessage("system", t("tidy.restore-failed", { error: d.error || t("tidy.unknown-error") }));
              }
            } catch (err) {
              appendMessage("system", t("tidy.restore-failed", { error: errorText(err) }));
            }
          });
          expand.querySelector(".archive-no-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            expand.remove();
          });
          expand.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); expand.remove(); } });
        });
        listEl.appendChild(item);
      });
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /archive [file?] [query] — fuzzy search then archive a specific record
  const archiveSectionMatch = userText.trim().match(/^\/?archive\s+(?:(people|loops|reflections|fragments)\s+)?(.+)/i);
  if (archiveSectionMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const fileMap = { people: "people.md", loops: "loops.md", reflections: "reflections.md", fragments: "fragments.md" };
    const fileArg = archiveSectionMatch[1];
    const query = archiveSectionMatch[2].trim();
    const targetFile = fileArg ? fileMap[fileArg.toLowerCase()] : null;
    appendMessage("system", t("tidy.searching", { query }));
    try {
      const qp = `/findSections?query=${encodeURIComponent(query)}&titleOnly=true${targetFile ? `&file=${encodeURIComponent(targetFile)}` : ""}`;
      const res = await api(qp, "GET");
      const data = await res.json();
      if (!data.ok || !data.results.length) {
        appendMessage("system", t("tidy.no-heading-archive", { query }));
        return;
      }
      const fallbackNote = data.fallback ? t("tidy.fallback-note") : "";
      const msgEl = appendMessage("system", t(data.results.length === 1 ? "tidy.found-archive-one" : "tidy.found-archive-many", { n: data.results.length, query, note: fallbackNote }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => {
        const item = document.createElement("div");
        item.className = "delete-result-btn archive-result-item";
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");
        item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); item.click(); } });
        item.innerHTML = `<span class="delete-result-file">${escapeHtml(r.file)}</span> › <span class="delete-result-section">${escapeHtml(r.section)}</span><span class="delete-result-preview">${escapeHtml(r.preview)}</span>`;
        item.addEventListener("click", async () => {
          if (item.classList.contains("delete-result-done") || item.querySelector(".archive-expand")) return;
          // Load full record content then show inline confirm
          const expand = document.createElement("div");
          expand.className = "archive-expand";
          expand.innerHTML = `<div class="archive-expand-content">${escapeHtml(t("tidy.loading"))}</div><div class="archive-confirm-row"><span class="archive-confirm-label">${escapeHtml(t("tidy.move-to-file", { file: "archive_" + r.file.replace('.md','') }))}</span><button class="archive-yes-btn">${escapeHtml(t("tidy.archive-btn"))}</button><button class="archive-no-btn">${escapeHtml(t("modal.btn-cancel"))}</button></div>`;
          item.appendChild(expand);
          // Load content
          try {
            const cr = await api(`/getMemoryFile?filename=${encodeURIComponent(r.file)}&section=${encodeURIComponent(r.section)}`, "GET");
            expand.querySelector(".archive-expand-content").textContent = cr.ok ? await cr.text() : t("everyday.load-failed");
          } catch {
            expand.querySelector(".archive-expand-content").textContent = t("everyday.load-failed");
          }
          expand.querySelector(".archive-yes-btn").addEventListener("click", async (e) => {
            e.stopPropagation();
            expand.remove();
            try {
              const res = await api("/moveToArchive", "POST", { moves: [{ sourceFile: r.file, sectionTitle: r.section }] });
              const d = await res.json();
              const result = d.results && d.results[0];
              if (result && result.ok) {
                appendMessage("system", t("tidy.archived-from", { section: r.section, file: r.file }));
                item.classList.add("delete-result-done");
              } else {
                appendMessage("system", t("tidy.archive-failed", { error: result?.error || t("tidy.unknown-error") }));
              }
            } catch (err) {
              appendMessage("system", t("tidy.archive-failed", { error: errorText(err) }));
            }
          });
          expand.querySelector(".archive-no-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            expand.remove();
          });
          expand.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); expand.remove(); } });
        });
        listEl.appendChild(item);
      });
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /deep [file?] [query] — move a record to deep archive (permanent tier)
  // Searches live memory AND archive files
  const deepSectionMatch = userText.trim().match(/^\/?deep\s+(?:(people|loops|reflections|fragments)\s+)?(.+)/i);
  if (deepSectionMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const fileMap = { people: "people.md", loops: "loops.md", reflections: "reflections.md", fragments: "fragments.md" };
    const fileArg = deepSectionMatch[1];
    const query = deepSectionMatch[2].trim();
    const targetFile = fileArg ? fileMap[fileArg.toLowerCase()] : null;
    appendMessage("system", t("tidy.searching-all-tiers", { query }));
    try {
      const qp = `/findSections?query=${encodeURIComponent(query)}&titleOnly=true&scope=all${targetFile ? `&file=${encodeURIComponent(targetFile)}` : ""}`;
      const res = await api(qp, "GET");
      const data = await res.json();
      if (!data.ok || !data.results.length) {
        appendMessage("system", t("tidy.no-heading", { query }));
        return;
      }
      const msgEl = appendMessage("system", t(data.results.length === 1 ? "tidy.found-cold-one" : "tidy.found-cold-many", { n: data.results.length, query }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => {
        const item = document.createElement("div");
        item.className = "delete-result-btn archive-result-item";
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");
        item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); item.click(); } });
        item.innerHTML = `<span class="delete-result-file">${escapeHtml(r.file)}</span> › <span class="delete-result-section">${escapeHtml(r.section)}</span><span class="delete-result-preview">${escapeHtml(r.preview)}</span>`;
        item.addEventListener("click", async () => {
          if (item.classList.contains("delete-result-done") || item.querySelector(".archive-expand")) return;
          const expand = document.createElement("div");
          expand.className = "archive-expand";
          expand.innerHTML = `<div class="archive-expand-content">${escapeHtml(t("tidy.loading"))}</div><div class="archive-confirm-row"><span class="archive-confirm-label">${escapeHtml(t("tidy.move-to-cold-q"))}</span><button class="archive-yes-btn">${escapeHtml(t("tidy.move-to-cold-btn"))}</button><button class="archive-no-btn">${escapeHtml(t("modal.btn-cancel"))}</button></div>`;
          item.appendChild(expand);
          try {
            const cr = await api(`/getMemoryFile?filename=${encodeURIComponent(r.file)}&section=${encodeURIComponent(r.section)}`, "GET");
            expand.querySelector(".archive-expand-content").textContent = cr.ok ? await cr.text() : t("everyday.load-failed");
          } catch {
            expand.querySelector(".archive-expand-content").textContent = t("everyday.load-failed");
          }
          expand.querySelector(".archive-yes-btn").addEventListener("click", async (e) => {
            e.stopPropagation();
            expand.remove();
            try {
              const res = await api("/moveToDeep", "POST", { moves: [{ sourceFile: r.file, sectionTitle: r.section }] });
              const d = await res.json();
              const result = d.results && d.results[0];
              if (result && result.ok) {
                const deepCountNow = parseInt(document.getElementById("deep-record-count")?.textContent || "0", 10) || 0;
                const tutorial = deepCountNow === 0 ? t("tidy.cold-tutorial-one") : "";
                appendMessage("system", t("tidy.moved-to-cold", { section: r.section, tutorial }));
                item.classList.add("delete-result-done");
                refreshDeepBadge();
              } else {
                appendMessage("system", t("tidy.move-failed", { error: result?.error || t("tidy.unknown-error") }));
              }
            } catch (err) {
              appendMessage("system", t("tidy.move-failed", { error: errorText(err) }));
            }
          });
          expand.querySelector(".archive-no-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            expand.remove();
          });
          expand.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); expand.remove(); } });
        });
        listEl.appendChild(item);
      });
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /browse [cold|archive?] [file] — list all section headers from one memory file (no tokens)
  // "/browse open loops" (the ☰ menu's Open loops) leaves out the closed ones.
  const openLoopsOnly = /^\/?browse\s+open\s+loops$/i.test(userText.trim());
  const browseMatch = (openLoopsOnly ? "/browse loops" : userText.trim()).match(/^\/?browse\s+(cold\s+|archive\s+)?(people|loops|reflections|fragments)$/i);
  if (browseMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    const tier = browseMatch[1] ? browseMatch[1].trim().toLowerCase() : "active";
    const fileType = browseMatch[2].toLowerCase();
    const fileMap = {
      active:  { people: "people.md",            loops: "loops.md",            reflections: "reflections.md",            fragments: "fragments.md" },
      archive: { people: "archive_people.md",     loops: "archive_loops.md",    reflections: "archive_reflections.md",    fragments: "archive_fragments.md" },
      cold:    { people: "deeparchive_people.md", loops: "deeparchive_loops.md",reflections: "deeparchive_reflections.md",fragments: "deeparchive_fragments.md" },
    };
    const filename = fileMap[tier][fileType];
    const tierLabel = tier === "active" ? t("tidy.tier-active") : tier === "archive" ? t("tidy.tier-archive") : t("tidy.tier-cold-storage");
    const msgEl = appendMessage("system", t("tidy.browsing", { tier: tierLabel, file: fileType }));
    try {
      const res = await api(`/browseFile?filename=${encodeURIComponent(filename)}`, "GET");
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Browse failed");
      let items = data.sections || data.headers.map(h => ({ title: h, tokLabel: null }));
      if (openLoopsOnly) {
        const file = await api("/getMemoryFile?filename=loops.md", "GET");
        if (!file.ok) throw new Error("Browse failed");
        const closed = closedLoopTitles(await file.text());
        items = items.filter(it => !closed.has(it.title.trim()));
        if (!items.length) { msgEl.textContent = t("menu.loops-none"); return; }
      }
      if (!items.length) { msgEl.textContent = t("tidy.browse-empty", { tier: tierLabel, file: fileType }); return; }
      msgEl.textContent = openLoopsOnly ? `${t("menu.loops")} — ${items.length}` : t(items.length === 1 ? "tidy.browse-count-one" : "tidy.browse-count-many", { tier: tierLabel, file: fileType, n: items.length });

      const listEl = document.createElement("div");
      listEl.className = "browse-list";

      const liveFileMap = {
        "archive_people.md": "people.md", "archive_loops.md": "loops.md",
        "archive_reflections.md": "reflections.md", "archive_fragments.md": "fragments.md",
        "deeparchive_people.md": "people.md", "deeparchive_loops.md": "loops.md",
        "deeparchive_reflections.md": "reflections.md", "deeparchive_fragments.md": "fragments.md",
      };

      const hasTok = items.some(it => it.tokLabel);
      const parseTokLabel = label => {
        if (!label) return 0;
        const m = label.match(/~([\d.]+)(k)?/);
        if (!m) return 0;
        return m[2] ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
      };

      const builtItems = items.map(({ title: sectionTitle, tokLabel }) => {
        const item = document.createElement("div");
        item.className = "browse-item";
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");

        const nameEl = document.createElement("span");
        nameEl.className = "browse-item-name";
        nameEl.textContent = sectionTitle;
        item.appendChild(nameEl);

        const tierBadge = document.createElement("span");
        tierBadge.className = "browse-item-tier";
        tierBadge.textContent = tierLabel;
        item.appendChild(tierBadge);

        if (tokLabel) {
          const tokEl = document.createElement("span");
          tokEl.className = "browse-item-tok";
          tokEl.textContent = tokLabel;
          item.appendChild(tokEl);
        }

        item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); item.click(); } });

        item.addEventListener("click", async () => {
          if (item.querySelector(".browse-expand")) return;

          if (tier === "active" || tier === "archive") {
            // Load content and open edit modal
            try {
              const cr = await api(`/getMemoryFile?filename=${encodeURIComponent(filename)}&section=${encodeURIComponent(sectionTitle)}`, "GET");
              if (!cr.ok) { appendMessage("system", t("tidy.could-not-load-record")); return; }
              const content = await cr.text();
              showEditModal(sectionTitle, filename, content, null);
            } catch (err) {
              appendMessage("system", t("tidy.load-failed", { error: errorText(err) }));
            }
          } else {
            // Cold storage — show restore buttons inline
            if (item.classList.contains("browse-done")) return;
            const destFile = liveFileMap[filename] || filename;
            const expand = document.createElement("div");
            expand.className = "browse-expand archive-expand";
            expand.innerHTML = `<div class="archive-expand-content">${escapeHtml(t("tidy.loading"))}</div><div class="archive-confirm-row"><span class="archive-confirm-label">${escapeHtml(t("tidy.restore-q", { section: sectionTitle, file: destFile }))}</span><button class="archive-yes-btn">${escapeHtml(t("tidy.to-active"))}</button><button class="archive-yes-btn browse-archive-btn">${escapeHtml(t("tidy.to-archive"))}</button><button class="archive-no-btn">${escapeHtml(t("modal.btn-cancel"))}</button></div>`;
            item.appendChild(expand);
            try {
              const cr = await api(`/getMemoryFile?filename=${encodeURIComponent(filename)}&section=${encodeURIComponent(sectionTitle)}`, "GET");
              expand.querySelector(".archive-expand-content").textContent = cr.ok ? await cr.text() : t("everyday.load-failed");
            } catch { expand.querySelector(".archive-expand-content").textContent = t("everyday.load-failed"); }

            expand.querySelectorAll(".archive-yes-btn").forEach(btn => {
              btn.addEventListener("click", async e => {
                e.stopPropagation();
                const toArchive = btn.classList.contains("browse-archive-btn");
                expand.remove();
                try {
                  const res = await api("/restoreFromDeep", "POST", { filename, section: sectionTitle, toArchive });
                  const d = await res.json();
                  if (d.ok) {
                    appendMessage("system", t(toArchive ? "tidy.restored-to-archive-arrow" : "tidy.restored-to-active-arrow", { section: sectionTitle }));
                    item.classList.add("browse-done");
                    item.style.opacity = "0.4";
                    refreshDeepBadge();
                  } else {
                    appendMessage("system", t("tidy.restore-failed", { error: d.error }));
                  }
                } catch (err) { appendMessage("system", t("tidy.restore-failed", { error: errorText(err) })); }
              });
            });
            expand.querySelector(".archive-no-btn").addEventListener("click", e => { e.stopPropagation(); expand.remove(); });
            expand.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); expand.remove(); } });
          }
        });

        return { el: item, sortName: sectionTitle.toLowerCase(), sortTok: parseTokLabel(tokLabel) };
      });

      // Sort header
      let browseSort = { col: null, dir: null };
      const nameHeaderEl = document.createElement("span");
      nameHeaderEl.className = "browse-header-col";
      nameHeaderEl.title = t("tooltip.sort-name");
      const tokHeaderEl = hasTok ? document.createElement("span") : null;
      if (tokHeaderEl) { tokHeaderEl.className = "browse-header-col browse-header-tok-col"; tokHeaderEl.title = t("tooltip.sort-size"); }

      const applyBrowseSort = () => {
        const sorted = browseSort.col === "name"
          ? [...builtItems].sort((a, b) => browseSort.dir === "asc" ? a.sortName.localeCompare(b.sortName) : b.sortName.localeCompare(a.sortName))
          : browseSort.col === "tok"
            ? [...builtItems].sort((a, b) => browseSort.dir === "asc" ? a.sortTok - b.sortTok : b.sortTok - a.sortTok)
            : [...builtItems];
        builtItems.forEach(({ el }) => el.remove());
        sorted.forEach(({ el }) => listEl.appendChild(el));
        nameHeaderEl.textContent = t("tidy.col-name") + (browseSort.col === "name" ? (browseSort.dir === "asc" ? " ▲" : " ▼") : "");
        if (tokHeaderEl) tokHeaderEl.textContent = t("tidy.col-size") + (browseSort.col === "tok" ? (browseSort.dir === "asc" ? " ▲" : " ▼") : "");
      };

      const cycleSort = col => {
        browseSort = browseSort.col !== col ? { col, dir: "asc" }
          : browseSort.dir === "asc" ? { col, dir: "desc" }
          : { col: null, dir: null };
        applyBrowseSort();
      };

      const headerEl = document.createElement("div");
      headerEl.className = "browse-header";
      nameHeaderEl.textContent = t("tidy.col-name");
      nameHeaderEl.addEventListener("click", () => cycleSort("name"));
      headerEl.appendChild(nameHeaderEl);
      if (tokHeaderEl) {
        tokHeaderEl.textContent = t("tidy.col-size");
        tokHeaderEl.addEventListener("click", () => cycleSort("tok"));
        headerEl.appendChild(tokHeaderEl);
      }
      listEl.appendChild(headerEl);
      builtItems.forEach(({ el }) => listEl.appendChild(el));

      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.browse-failed", { error: errorText(err) }));
    }
    return;
  }

  // Malformed /browse intercept: input starts with /browse but didn't match the
  // valid grammar above. Show usage and DO NOT fall through to /chat — Claude
  // shouldn't be asked to interpret a half-typed command. Input is preserved
  // (selected) so the user can correct in place instead of retyping.
  if (/^\/?browse(\s|$)/i.test(userText.trim())) {
    hideCmdSuggestions();
    inputEl.focus();
    inputEl.select();
    appendMessage("system", t("tidy.browse-usage"));
    return;
  }

  // /compact-review [file?] — surface verbose records (no level flag; level chosen per-record in modal)
  const compactReviewMatch = userText.trim().match(/^\/?compact-review(?:\s+(people|loops|reflections|fragments))?$/i);
  if (compactReviewMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const fileMap = { people: "people.md", loops: "loops.md", reflections: "reflections.md", fragments: "fragments.md" };
    const fileArg = compactReviewMatch[1];
    const targetFile = fileArg ? fileMap[fileArg.toLowerCase()] : null;
    startReview("compact", t("tidy.scanning-verbose", { file: targetFile || t("tidy.label-all-files") }), () => runCompactReview(targetFile));
    return;
  }

  // /compact [file?] [query] — fuzzy search then open compact modal for that record
  const compactSectionMatch = userText.trim().match(/^\/?compact\s+(?:(people|loops|reflections|fragments)\s+)?(.+)/i);
  if (compactSectionMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const fileMap = { people: "people.md", loops: "loops.md", reflections: "reflections.md", fragments: "fragments.md" };
    const fileArg = compactSectionMatch[1];
    const query = compactSectionMatch[2].trim();
    const targetFile = fileArg ? fileMap[fileArg.toLowerCase()] : null;
    appendMessage("system", t("tidy.searching", { query }));
    try {
      const qp = `/findSections?query=${encodeURIComponent(query)}&titleOnly=true${targetFile ? `&file=${encodeURIComponent(targetFile)}` : ""}`;
      const res = await api(qp, "GET");
      const data = await res.json();
      if (!data.ok || !data.results.length) {
        appendMessage("system", t("tidy.no-heading-content", { query, hint: "" }));
        return;
      }
      const fallbackNote = data.fallback ? t("tidy.fallback-note") : "";
      if (data.results.length === 1) {
        showCompactModal([{ file: data.results[0].file, sectionTitle: data.results[0].section, verbosityScore: null, tokenSavings: null }]);
        return;
      }
      const msgEl = appendMessage("system", t("tidy.found-compact", { n: data.results.length, query, note: fallbackNote }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => {
        const btn = document.createElement("button");
        btn.className = "delete-result-btn";
        btn.innerHTML = `<span class="delete-result-file">${escapeHtml(r.file)}</span> › <span class="delete-result-section">${escapeHtml(r.section)}</span><span class="delete-result-preview">${escapeHtml(r.preview)}</span>`;
        btn.addEventListener("click", () => {
          showCompactModal([{ file: r.file, sectionTitle: r.section, verbosityScore: null, tokenSavings: null }]);
        });
        listEl.appendChild(btn);
      });
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /edit [file?] [query] — fuzzy search then open editor
  const editSectionMatch = userText.trim().match(/^\/?edit\s+(?:(people|loops|reflections|fragments)\s+)?(.+)/i);
  if (editSectionMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const fileMap = { people: "people.md", loops: "loops.md", reflections: "reflections.md", fragments: "fragments.md" };
    const fileArg = editSectionMatch[1];
    const query = editSectionMatch[2].trim();
    const targetFile = fileArg ? fileMap[fileArg.toLowerCase()] : null;
    appendMessage("system", t(archiveMode === 1 ? "tidy.searching-incl-archive" : "tidy.searching", { query }));
    try {
      const qp = `/findSections?query=${encodeURIComponent(query)}&titleOnly=true${targetFile ? `&file=${encodeURIComponent(targetFile)}` : ""}${archiveMode === 1 ? "&scope=all" : ""}`;
      const res = await api(qp, "GET");
      const data = await res.json();
      if (!data.ok || !data.results.length) {
        const archiveHint = !archiveMode ? t("tidy.archive-hint") : "";
        appendMessage("system", t("tidy.no-heading-content", { query, hint: archiveHint }));
        return;
      }
      const fallbackNote = data.fallback ? t("tidy.fallback-note") : "";
      if (data.results.length === 1) {
        runEditSection(data.results[0].file, data.results[0].section, null, data.results[0].occurrenceIndex);
        return;
      }
      // Multiple matches — show tappable list
      const msgEl = appendMessage("system", t("tidy.found-edit", { n: data.results.length, query, note: fallbackNote }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => {
        const btn = document.createElement("button");
        btn.className = "delete-result-btn";
        btn.innerHTML = `<span class="delete-result-file">${escapeHtml(r.file)}</span> › <span class="delete-result-section">${escapeHtml(r.section)}</span><span class="delete-result-preview">${escapeHtml(r.preview)}</span>`;
        btn.addEventListener("click", () => {
          runEditSection(r.file, r.section, null, r.occurrenceIndex);
        });
        listEl.appendChild(btn);
      });
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /delete [query] — search and permanently delete a section
  const deleteMatch = userText.trim().match(/^\/?delete\s+(.+)/i);
  if (deleteMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const query = deleteMatch[1].trim();
    appendMessage("system", t(archiveMode ? "tidy.searching-incl-archive" : "tidy.searching", { query }));
    try {
      const res = await api(`/findSections?query=${encodeURIComponent(query)}&titleOnly=true${archiveMode ? "&scope=all" : ""}`, "GET");
      const data = await res.json();
      if (!data.ok || !data.results.length) {
        const archiveHint = !archiveMode ? t("tidy.archive-hint") : "";
        appendMessage("system", t("tidy.no-heading-content", { query, hint: archiveHint }));
        return;
      }
      const fallbackNote = data.fallback ? t("tidy.fallback-note") : "";
      if (data.results.length === 1) {
        showDeleteModal(data.results[0].file, data.results[0].section, null, false, data.results[0].occurrenceIndex);
        return;
      }
      // Multiple matches — show numbered list
      const msgEl = appendMessage("system", t("tidy.found-delete", { n: data.results.length, query, note: fallbackNote }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => {
        const btn = document.createElement("button");
        btn.className = "delete-result-btn delete-hover";
        btn.innerHTML = `<span class="delete-result-file">${escapeHtml(r.file)}</span> › <span class="delete-result-section">${escapeHtml(r.section)}</span><span class="delete-result-preview">${escapeHtml(r.preview)}</span>`;
        btn.addEventListener("click", () => {
          showDeleteModal(r.file, r.section, btn, false, r.occurrenceIndex);
        });
        listEl.appendChild(btn);
      });
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /references [query] — find all records that mention a person or topic (content search)
  const referencesMatch = userText.trim().match(/^\/?references\s+(.+)/i);
  if (referencesMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const query = referencesMatch[1].trim();
    appendMessage("system", t(archiveMode ? "tidy.searching-refs-archive" : "tidy.searching-refs", { query }));
    try {
      const res = await api(`/findSections?query=${encodeURIComponent(query)}${archiveMode ? "&scope=all" : ""}`, "GET");
      const data = await res.json();
      if (!data.ok || !data.results.length) {
        const archiveHint = !archiveMode ? t("tidy.archive-hint") : "";
        appendMessage("system", t("tidy.no-mentions", { query, hint: archiveHint }));
        return;
      }
      const msgEl = appendMessage("system", t(data.results.length === 1 ? "tidy.found-mentions-one" : "tidy.found-mentions-many", { n: data.results.length, query }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => {
        const btn = document.createElement("button");
        btn.className = "delete-result-btn";
        btn.innerHTML = `<span class="delete-result-file">${escapeHtml(r.file)}</span> › <span class="delete-result-section">${escapeHtml(r.section)}</span><span class="delete-result-preview">${highlightKeyword(r.preview, query)}</span>`;
        btn.addEventListener("click", () => { runEditSection(r.file, r.section, query, r.occurrenceIndex); });
        listEl.appendChild(btn);
      });
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /recall [query] — search cold storage by name or topic
  const recallMatch = userText.trim().match(/^\/?recall(?:\s+(.+))?$/i);
  if (recallMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    const query = recallMatch[1] ? recallMatch[1].trim() : null;

    // Open the cold-storage expand on a host element (the visible row).
    // Shared by the search-result list (buildRecallItem) and the browse-style
    // sortable list rendered for the cold-storage pill click. The expand is
    // appended directly to hostEl, so hostEl MUST be visible for the user to
    // see it (don't pass a hidden stub).
    async function openColdRecord(r, hostEl) {
      if (hostEl.querySelector(".archive-expand")) return;
      let content = r.content;
      if (!content) {
        try {
          hostEl.style.opacity = "0.5";
          const res = await api(`/getMemoryFile?filename=${encodeURIComponent(r.file)}&section=${encodeURIComponent(r.section)}`, "GET");
          content = res.ok ? await res.text() : t("tidy.could-not-load-content");
        } catch { content = t("tidy.could-not-load-content"); }
        finally { hostEl.style.opacity = ""; }
      }
      const expand = document.createElement("div");
      expand.className = "archive-expand";
      // Button order matches the Edit Record modal pattern:
      //   destructive on the left (Delete) → neutral middle (Cancel) →
      //   tier-mover (Restore dropdown + button) → primary save (Save) →
      //   secondary primary (Use in chat) on the right.
      // .archive-no-btn (Cancel) gets margin-left:auto via CSS so Delete
      // sits alone on the left and everything else clusters right.
      expand.innerHTML = `<textarea class="archive-expand-textarea" spellcheck="false"></textarea><div class="archive-confirm-row vault-action-row"><button class="recall-delete-btn btn-ghost">${escapeHtml(t("tidy.delete"))}</button><button class="archive-no-btn">${escapeHtml(t("modal.btn-cancel"))}</button><select class="vault-restore-select"><option value="active">${escapeHtml(t("tidy.restore-to-active-opt"))}</option><option value="archive">${escapeHtml(t("tidy.restore-to-archive-opt"))}</option></select><button class="archive-yes-btn">${escapeHtml(t("tidy.restore"))}</button><button class="vault-save-btn" disabled>${escapeHtml(t("modal.btn-save"))}</button><button class="vault-context-btn">${escapeHtml(t("tidy.use-in-chat"))}</button></div>`;
      const ta       = expand.querySelector(".archive-expand-textarea");
      const saveBtn  = expand.querySelector(".vault-save-btn");
      ta.value = content;
      ta.dataset.originalContent = content;
      ta.dataset.openHash = await _sha256Hex(content);
      // Auto-grow up to a cap so short records don't waste vertical space and
      // long ones become scrollable rather than pushing buttons off-screen.
      const autosize = () => {
        ta.style.height = "auto";
        ta.style.height = Math.min(ta.scrollHeight, 260) + "px";
      };
      requestAnimationFrame(autosize);
      ta.addEventListener("input", () => {
        autosize();
        saveBtn.disabled = ta.value === ta.dataset.originalContent;
      });
      hostEl.appendChild(expand);
      expand.querySelector(".archive-yes-btn").addEventListener("click", async (e) => {
        e.stopPropagation();
        const dest = expand.querySelector(".vault-restore-select").value;
        const restorePayload = { filename: r.file, section: r.section, toArchive: dest === "archive" };
        if (!r.file || !r.section) { appendMessage("system", t("tidy.restore-missing", { file: r.file, section: r.section })); return; }
        try {
          const res = await api("/restoreFromDeep", "POST", restorePayload);
          const data = await res.json();
          if (!data.ok) { appendMessage("system", t("tidy.restore-failed", { error: data.error })); return; }
          expand.remove();
          hostEl.classList.add("delete-result-done");
          const destLabel = dest === "archive" ? t("tidy.dest-archive") : t("tidy.dest-active");
          appendMessage("system", t("tidy.restored-to", { section: r.section, dest: destLabel }));
          refreshDeepBadge();
        } catch (err) { appendMessage("system", t("tidy.restore-failed", { error: errorText(err) })); }
      });
      // Save edits back to the deep-archive file. Uses /replaceSection so
      // header changes are validated for collision (same path Edit Record uses).
      saveBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const newText = ta.value.trim();
        if (!newText) { appendMessage("system", t("tidy.save-empty")); return; }
        saveBtn.disabled = true;
        const prevLabel = saveBtn.textContent;
        saveBtn.textContent = t("everyday.saving");
        try {
          const sectionHash = ta.dataset.openHash || "";
          const res = await api("/replaceSection", "POST", { filename: r.file, sectionTitle: r.section, compactedText: newText, ...(sectionHash ? { sectionHash } : {}), ...(typeof r.occurrenceIndex === "number" ? { occurrenceIndex: r.occurrenceIndex } : {}) });
          const data = await res.json();
          if (await handleConflict(res, data, {
            container: expand,
            onReload: async () => {
              try {
                const rr = await api(`/getMemoryFile?filename=${encodeURIComponent(r.file)}&section=${encodeURIComponent(r.section)}`, "GET");
                if (!rr.ok) { appendMessage("system", t("everyday.reload-failed")); return; }
                const fresh = await rr.text();
                ta.value = fresh;
                ta.dataset.openHash = await _sha256Hex(fresh);
              } catch (e) {
                appendMessage("system", t("everyday.reload-failed-detail", { error: errorText(e) }));
              }
            },
          })) {
            saveBtn.disabled = false;
            saveBtn.textContent = prevLabel;
            return;
          }
          if (!data.ok) {
            appendMessage("system", t("tidy.save-failed", { error: data.error || t("tidy.unknown-error") }));
            saveBtn.disabled = false;
            saveBtn.textContent = prevLabel;
            return;
          }
          // Reset the dirty baseline so Save re-disables until the next edit.
          ta.dataset.originalContent = ta.value;
          content = ta.value; // so Use in chat (below) picks up edits
          saveBtn.textContent = t("tidy.saved-short");
          setTimeout(() => { if (saveBtn.isConnected) saveBtn.textContent = prevLabel; }, 1200);
        } catch (err) {
          appendMessage("system", t("tidy.save-failed", { error: errorText(err) }));
          saveBtn.disabled = false;
          saveBtn.textContent = prevLabel;
        }
      });
      expand.querySelector(".vault-context-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        // Use the current textarea value so unsaved edits are reflected in
        // the chat-loaded context. Matches what the user is looking at.
        const useContent = ta.value;
        expand.remove();
        pendingRecallContext = { section: r.section, file: r.file, content: useContent };
        updateVaultBar();
        updateMemoryBadge(_workingBytes);
        appendMessage("system", t("tidy.loaded-from-cold", { section: r.section }));
      });
      // Delete from cold storage — uses the standard delete-confirm modal,
      // which surfaces the "no restore path" warning automatically since
      // the file starts with deeparchive_. After delete, the deleteModalConfirm
      // handler refreshes the deep badge and marks hostEl visually done.
      expand.querySelector(".recall-delete-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        expand.remove();
        showDeleteModal(r.file, r.section, hostEl, false, null);
      });
      expand.querySelector(".archive-no-btn").addEventListener("click", (e) => { e.stopPropagation(); expand.remove(); });
      expand.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); expand.remove(); } });
    }

    // Build a search-result row for /recall [query] mode.
    function buildRecallItem(r, listEl) {
      const item = document.createElement("div");
      item.className = "delete-result-btn restore-result-item";
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); item.click(); } });
      const fileDisplay = r.file.replace("deeparchive_", "").replace(".md", "").replace(/_/g, " ");
      const fileLabel = `<span class="delete-result-file">${escapeHtml(fileDisplay)} <span style="font-size:0.75em;opacity:0.7">${escapeHtml(t("tidy.cold-file-label"))}</span></span>`;
      item.innerHTML = `${fileLabel} › <span class="delete-result-section">${escapeHtml(r.section)}</span>${r.preview ? `<span class="delete-result-preview">${escapeHtml(r.preview)}</span>` : ""}`;
      item.addEventListener("click", () => openColdRecord(r, item));
      listEl.appendChild(item);
    }

    if (!query) {
      // Browse mode: render a /browse-style multi-section sortable view.
      // One sortable list per file (People / Loops / Reflections / Fragments)
      // with token sizes, click-to-expand showing the full record + Use in
      // chat / Restore / Delete. Mirrors the look of /browse cold per-file
      // but stacks all four sections in one chat message.
      appendMessage("system", t("tidy.loading-cold"));
      try {
        const files = ["deeparchive_people.md", "deeparchive_loops.md", "deeparchive_reflections.md", "deeparchive_fragments.md"];
        const labels = {
          "deeparchive_people.md":      t("tidy.group-people"),
          "deeparchive_loops.md":       t("tidy.group-loops"),
          "deeparchive_reflections.md": t("tidy.group-reflections"),
          "deeparchive_fragments.md":   t("tidy.group-fragments"),
        };
        const responses = await Promise.all(files.map(f =>
          api(`/browseFile?filename=${encodeURIComponent(f)}`, "GET")
            .then(r => r.json())
            .catch(() => ({ ok: false, sections: [] }))
        ));
        const total = responses.reduce((s, r) => s + (r.sections?.length || 0), 0);
        if (total === 0) {
          appendMessage("system", t("tidy.cold-empty"));
          return;
        }
        const msgEl = appendMessage("system", t(total === 1 ? "tidy.cold-total-one" : "tidy.cold-total-many", { n: total }));

        const parseTokLabel = label => {
          if (!label) return 0;
          const m = label.match(/~([\d.]+)(k)?/);
          if (!m) return 0;
          return m[2] ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
        };

        files.forEach((file, idx) => {
          const items = responses[idx].sections || [];
          if (items.length === 0) return;

          // Section header showing the file label + count.
          const groupHeader = document.createElement("div");
          groupHeader.className = "browse-group-header";
          groupHeader.textContent = t(items.length === 1 ? "tidy.group-count-one" : "tidy.group-count-many", { label: labels[file], n: items.length });
          msgEl.appendChild(groupHeader);

          // Browse-style list with Name / Size sort header.
          const listEl = document.createElement("div");
          listEl.className = "browse-list";
          msgEl.appendChild(listEl);

          const hasTok = items.some(it => it.tokLabel);
          const builtItems = items.map(({ title: sectionTitle, tokLabel }) => {
            const row = document.createElement("div");
            row.className = "browse-item";
            row.setAttribute("tabindex", "0");
            row.setAttribute("role", "button");

            const nameEl = document.createElement("span");
            nameEl.className = "browse-item-name";
            nameEl.textContent = sectionTitle;
            row.appendChild(nameEl);

            const tierBadge = document.createElement("span");
            tierBadge.className = "browse-item-tier";
            tierBadge.textContent = t("tidy.tier-cold");
            row.appendChild(tierBadge);

            if (tokLabel) {
              const tokEl = document.createElement("span");
              tokEl.className = "browse-item-tok";
              tokEl.textContent = tokLabel;
              row.appendChild(tokEl);
            }

            row.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); row.click(); } });

            // Click → expand directly on this row using the shared helper.
            row.addEventListener("click", () => {
              openColdRecord({ file, section: sectionTitle, preview: "", content: null }, row);
            });

            return { el: row, sortName: sectionTitle.toLowerCase(), sortTok: parseTokLabel(tokLabel) };
          });

          // Sort header (per-section state).
          let sortState = { col: null, dir: null };
          const headerEl = document.createElement("div");
          headerEl.className = "browse-header";
          const nameHeaderEl = document.createElement("span");
          nameHeaderEl.className = "browse-header-col browse-header-name-col";
          nameHeaderEl.title = t("tooltip.sort-name");
          const tokHeaderEl = hasTok ? document.createElement("span") : null;
          if (tokHeaderEl) { tokHeaderEl.className = "browse-header-col browse-header-tok-col"; tokHeaderEl.title = t("tooltip.sort-size"); }

          const applySort = () => {
            const sorted = sortState.col === "name"
              ? [...builtItems].sort((a, b) => sortState.dir === "asc" ? a.sortName.localeCompare(b.sortName) : b.sortName.localeCompare(a.sortName))
              : sortState.col === "tok"
                ? [...builtItems].sort((a, b) => sortState.dir === "asc" ? a.sortTok - b.sortTok : b.sortTok - a.sortTok)
                : [...builtItems];
            builtItems.forEach(({ el }) => el.remove());
            sorted.forEach(({ el }) => listEl.appendChild(el));
            nameHeaderEl.textContent = t("tidy.col-name") + (sortState.col === "name" ? (sortState.dir === "asc" ? " ▲" : " ▼") : "");
            if (tokHeaderEl) tokHeaderEl.textContent = t("tidy.col-size") + (sortState.col === "tok" ? (sortState.dir === "asc" ? " ▲" : " ▼") : "");
          };
          const cycleSort = col => {
            sortState = sortState.col !== col ? { col, dir: "asc" }
              : sortState.dir === "asc" ? { col, dir: "desc" }
              : { col: null, dir: null };
            applySort();
          };

          nameHeaderEl.textContent = t("tidy.col-name");
          nameHeaderEl.addEventListener("click", () => cycleSort("name"));
          headerEl.appendChild(nameHeaderEl);
          if (tokHeaderEl) {
            tokHeaderEl.textContent = t("tidy.col-size");
            tokHeaderEl.addEventListener("click", () => cycleSort("tok"));
            headerEl.appendChild(tokHeaderEl);
          }
          listEl.appendChild(headerEl);
          builtItems.forEach(({ el }) => listEl.appendChild(el));
        });

        const hint = document.createElement("div");
        hint.style.cssText = "font-size:0.75em;opacity:0.5;padding:6px 2px 2px";
        hint.textContent = t("tidy.recall-tip");
        msgEl.appendChild(hint);
      } catch (err) {
        appendMessage("system", t("tidy.cold-browse-failed", { error: errorText(err) }));
      }
      return;
    }

    // Search mode
    appendMessage("system", t("tidy.searching-cold", { query }));
    try {
      const res = await api("/recall", "POST", { query, maxResults: 5 });
      const data = await res.json();
      if (!data.ok || !data.results || !data.results.length) {
        appendMessage("system", t("tidy.no-cold-match", { query }));
        return;
      }
      const msgEl = appendMessage("system", t(data.results.length === 1 ? "tidy.found-cold-records-one" : "tidy.found-cold-records-many", { n: data.results.length, query }));
      const listEl = document.createElement("div");
      listEl.className = "delete-results-list";
      data.results.forEach(r => buildRecallItem(r, listEl));
      msgEl.appendChild(listEl);
    } catch (err) {
      appendMessage("system", t("tidy.cold-search-failed", { error: errorText(err) }));
    }
    return;
  }

  // /archive-ignored — inline list of sections dismissed from /archive-review,
  // mirroring the /audit ignored UX (per-row Un-ignore + Prune ghosts footer).
  if (userText.trim().match(/^\/?archive-ignored$/i)) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    runReviewIgnoredList({
      title: t("tidy.archive-ignored-title"),
      listEndpoint: "/archiveDismissed",
      undismissEndpoint: "/archiveUndismiss",
      pruneEndpoint: "/archivePrune",
      emptyHint: t("tidy.archive-ignored-empty"),
    });
    return;
  }

  // /deep-ignored — same UX as /archive-ignored, scoped to /deep-review dismissals.
  if (userText.trim().match(/^\/?deep-ignored$/i)) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    runReviewIgnoredList({
      title: t("tidy.deep-ignored-title"),
      listEndpoint: "/deepDismissed",
      undismissEndpoint: "/deepUndismiss",
      pruneEndpoint: "/deepPrune",
      emptyHint: t("tidy.deep-ignored-empty"),
    });
    return;
  }

  // /journal-flush [days] — move journal entries older than N days to archive_reflections.md
  const flushMatch = userText.trim().match(/^\/?journal-flush(?:\s+(\d+))?$/i);
  if (flushMatch) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    const days = flushMatch[1] ? parseInt(flushMatch[1], 10) : 60;
    // Normalize cutoff to UTC midnight to avoid timezone drift
    const cutoffUTC = new Date();
    cutoffUTC.setUTCHours(0, 0, 0, 0);
    cutoffUTC.setUTCDate(cutoffUTC.getUTCDate() - days);
    try {
      const res = await api("/getMemoryFile?filename=reflections.md", "GET");
      if (!res.ok) throw new Error("Could not load reflections.md");
      const text = await res.text();
      const lines = text.split("\n");
      // All dated ## sections in reflections.md are journal entries — no Type tag needed
      const aged = [];
      for (const line of lines) {
        const m = line.match(/^##\s+(\d{4}-\d{2}-\d{2})(.*)/);
        if (!m) continue;
        const title = (m[1] + m[2]).trim();
        if (new Date(m[1]) < cutoffUTC) aged.push(title);
      }
      if (!aged.length) {
        appendMessage("system", t("tidy.flush-none", { days }));
        return;
      }
      // Extract full section blocks for zip export
      // Use trim() on both sides to guard against trailing-whitespace mismatch
      const titleSet = new Set(aged.map(title => title.trim()));
      const agedBlocks = [];
      let si = 0;
      while (si < lines.length) {
        const hm = lines[si].match(/^##\s+(.+)/);
        if (hm && titleSet.has(hm[1].trim())) {
          const block = [lines[si++]];
          while (si < lines.length && !/^##\s+/.test(lines[si])) block.push(lines[si++]);
          agedBlocks.push(block.join("\n").trim());
        } else { si++; }
      }
      const doMove = async (btnRow) => {
        btnRow.remove();
        appendMessage("system", t(aged.length === 1 ? "tidy.flush-moving-one" : "tidy.flush-moving-many", { n: aged.length }));
        try {
          const moves = aged.map(title => ({ sourceFile: "reflections.md", sectionTitle: title }));
          const mvRes = await api("/moveToArchive", "POST", { moves });
          const mvData = await mvRes.json();
          const succeeded = mvData.results.filter(r => r.ok).length;
          const failed = mvData.results.filter(r => !r.ok);
          let msg = t(succeeded === 1 ? "tidy.flush-archived-one" : "tidy.flush-archived-many", { n: succeeded });
          if (failed.length) msg += "\n" + t("tidy.flush-failed-list", { n: failed.length, list: failed.map(f => f.sectionTitle).join(", ") });
          appendMessage("system", msg);
        } catch (err) {
          appendMessage("system", t("tidy.flush-failed", { error: errorText(err) }));
        }
      };
      // Build a readable label for each entry: timestamp + first non-metadata content line
      const entryLabels = agedBlocks.map((block, i) => {
        const blockLines = block.split("\n");
        const firstContent = blockLines.find(l => l.trim() && !l.startsWith("##") && !l.match(/^[-–]\s*\w+:/));
        const preview = firstContent ? ` — ${firstContent.trim().slice(0, 60)}${firstContent.trim().length > 60 ? "…" : ""}` : "";
        return `  · ${aged[i]}${preview}`;
      });
      const msgEl = appendMessage("system", t(aged.length === 1 ? "tidy.flush-confirm-one" : "tidy.flush-confirm-many", { n: aged.length, days, list: entryLabels.join("\n") }));
      const btnRow = document.createElement("div");
      btnRow.className = "delete-results-list";
      const dlMoveBtn = document.createElement("button");
      dlMoveBtn.className = "btn-archive-confirm";
      dlMoveBtn.textContent = t("tidy.flush-download-move");
      dlMoveBtn.addEventListener("click", async () => {
        const dateStr = new Date().toISOString().split("T")[0];
        const zipContent = `# Journal Archive — ${dateStr}\n\nExported from WhosWhoZoo before archiving.\n\n---\n\n` + agedBlocks.join("\n\n---\n\n");
        const zip = new JSZip();
        zip.file(`journal-archive-${dateStr}.md`, zipContent);
        const blob = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = `journal-archive-${dateStr}.zip`;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
        await doMove(btnRow);
      });
      const moveBtn = document.createElement("button");
      moveBtn.className = "btn-archive-confirm";
      moveBtn.textContent = t("tidy.flush-move-n", { n: aged.length });
      moveBtn.addEventListener("click", () => doMove(btnRow));
      const cancelBtn = document.createElement("button");
      cancelBtn.className = "btn-secondary";
      cancelBtn.textContent = t("modal.btn-cancel");
      cancelBtn.addEventListener("click", () => { btnRow.remove(); appendMessage("system", t("tidy.cancelled")); });
      btnRow.appendChild(dlMoveBtn);
      btnRow.appendChild(moveBtn);
      btnRow.appendChild(cancelBtn);
      msgEl.appendChild(btnRow);
    } catch (err) {
      appendMessage("system", t("tidy.flush-failed", { error: errorText(err) }));
    }
    return;
  }

  // /journal <entry> — polish with Claude, preview, then save to reflections.md
  const journalMatch = userText.trim().match(/^\/?journal\s+([\s\S]+)/i);
  if (!brief && (journalMatch || /^\/?journal$/i.test(userText.trim()))) {
    inputEl.value = "";
    inputEl.style.height = "auto";
    hideCmdSuggestions();
    const entryText = journalMatch ? journalMatch[1].trim() : null;
    if (!entryText) {
      appendMessage("system", t("everyday.journal-usage"));
      return;
    }
    const thinking = appendMessage("thinking", t("everyday.polishing"));
    try {
      const res = await api("/polishText", "POST", { text: entryText });
      const data = await res.json();
      thinking.remove();
      if (!data.ok) throw new Error(data.error || "Failed to polish");
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const timeStr = now.toTimeString().slice(0, 5);
      // /polishText now returns {summary, body}. Build the header with the
      // summary so journal entries are glanceable in /browse reflections
      // and /audit listings. Fall back to date-only if summary came back
      // empty for any reason — defensive against future endpoint drift.
      const polishedBody = data.body || data.text || "";
      const headerSummary = (data.summary || "").trim();
      const header = headerSummary
        ? `## ${dateStr} ${timeStr} – ${headerSummary}`
        : `## ${dateStr} ${timeStr}`;
      const proposal = {
        action: "insertSection",
        filename: "reflections.md",
        section: `${header}\n\n${polishedBody}\n`,
        summary: headerSummary
          ? t("everyday.journal-summary", { summary: headerSummary })
          : t("everyday.journal-summary-date", { date: dateStr, time: timeStr }),
      };
      writeQueue = [];
      writeQueueTotal = 0;
      pendingWrite = proposal;
      showPreview(proposal);
    } catch (err) {
      thinking.remove();
      appendMessage("system", t("everyday.polish-failed", { error: errorText(err) }));
    }
    return;
  }

  if (pendingAttachments.length && !userText) {
    showToast(t("toast.attach-add-instructions"));
    inputEl.focus();
    return;
  }

  // Catch-all: any input starting with /word that didn't match a command
  // handler above. Prevents typos like /brwose or /audi t from falling
  // through to /chat and burning a Claude round-trip on a half-typed
  // command. The user gets a usage hint and a pointer back to the
  // autocomplete menu. Skipped in conv mode (voice transcripts rarely
  // start with "/word" and the user can't see autocomplete there anyway).
  // CRITICAL: do NOT clear inputEl here. Users sometimes paste content
  // starting with "/" (Unix paths, code snippets, regexes); clearing
  // would destroy their text irreversibly. Leave the input intact and
  // select it so they can hit backspace once or type to replace.
  if (!brief && /^\//.test(userText.trim())) {
    const trimmed = userText.trim();
    const typed = trimmed.split(/\s/)[0];
    const isBare = typed === "/";
    hideCmdSuggestions();
    inputEl.focus();
    inputEl.select();
    appendMessage(
      "system",
      isBare
        ? t("everyday.cmd-partial")
        : t("everyday.cmd-unknown", { cmd: typed })
    );
    return;
  }

  // Number shortcut for disambiguation
  if (pendingDisambig && /^\d+$/.test(userText.trim())) {
    const idx = parseInt(userText.trim()) - 1;
    if (idx >= 0 && idx < pendingDisambig.options.length) {
      const chosenName = pendingDisambig.options[idx];
      const originalQuery = pendingDisambig.query;
      pendingDisambig = null;
      userText = `${originalQuery} — specifically ${chosenName}`;
    }
  } else {
    pendingDisambig = null;
  }

  if (typeof text !== "string") {
    inputEl.value = "";
    inputEl.style.height = "auto";
  }

  let userBubble = null;
  if (!userText.trim().startsWith("/") || brief || silent) {
    userBubble = appendMessage("user", userText);
  }
  // Kept for Try again: a retry replaces this turn's bubbles and resends its files.
  const sentAttachments = pendingAttachments.slice();
  const historyAttachCount = attachmentsInHistory.length;
  let thumbsBubble = null;

  // Build message content — plain string or multi-modal array
  let messageContent = userText;
  // _lastSentImage is NOT pre-cleared here. It's replaced below if a new image is in this turn,
  // or kept as-is if this is a disambiguation reply with no image. Cleared at line 3467 after use.
  if (pendingAttachments.length) {
    thumbsBubble = appendAttachmentThumbs(pendingAttachments);
    // If any attachment is non-text, build a blocks array
    const hasMedia = pendingAttachments.some(a => a.type !== "text");
    if (hasMedia) {
      const blocks = [{ type: "text", text: userText }];
      for (const att of pendingAttachments) {
        if (att.type === "text") {
          blocks[0].text += `\n\n[Attached file: ${att.name}]\n${att.text}`;
        } else if (att.type === "image") {
          blocks.push({ type: "image", source: { type: "base64", media_type: att.mimeType, data: att.base64 } });
        } else {
          blocks.push({ type: "document", source: { type: "base64", media_type: att.mimeType, data: att.base64 } });
        }
      }
      messageContent = blocks;
    } else {
      // All text files — inline them
      let extra = "";
      for (const att of pendingAttachments) extra += `\n\n[Attached file: ${att.name}]\n${att.text}`;
      messageContent = userText + extra;
    }
    for (const att of pendingAttachments) attachmentsInHistory.push({ name: att.name, type: att.type });
    updateContextAttachBar();
    // Capture last image before clearing — needed for addPhoto write proposals
    const imgAtt = pendingAttachments.find(a => a.type === "image");
    _lastSentImage = imgAtt ? { base64: imgAtt.base64, mimeType: imgAtt.mimeType } : _lastSentImage;
    clearAttachment();
  } else if (!pendingDisambig) {
    // No attachment this turn and no disambiguation in progress — expire any stale image stash
    // so it can't silently attach to a future addPhoto proposal the user didn't intend
    _lastSentImage = null;
  }

  // Prepend vault recall context if loaded
  if (pendingRecallContext) {
    const vaultPrefix = `[VAULT RECORD: ${pendingRecallContext.section} from ${pendingRecallContext.file}]\n${pendingRecallContext.content}\n\n---\n`;
    messageContent = typeof messageContent === "string"
      ? vaultPrefix + messageContent
      : [{ type: "text", text: vaultPrefix }, ...(Array.isArray(messageContent) ? messageContent : [{ type: "text", text: messageContent }])];
  }

  if (convChatAbort) return; // already a request in flight — ignore duplicate send

  messages.push({ role: "user", content: messageContent });

  const thinking = appendMessage("thinking", "Thinking...");
  sendBtn.classList.add("hidden");
  stopBtn.classList.remove("hidden");

  try {
    convChatAbort = new AbortController();
    let data;
    let _streamedReplyEl = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await api("/chat", "POST", { messages, brief, clientDate: new Date().toLocaleDateString("en-CA"), model: modelPref, archive: archiveMode >= 1 }, true, convChatAbort?.signal);
      // The auth gate answers 401 in plain text, which res.json() can't parse.
      if (res.status === 401) throw codedError("session_ended", "401 Unauthorized");
      if (res.headers.get("content-type")?.includes("text/event-stream")) {
        const sr = await consumeChatStream(res, thinking);
        if (sr.aborted) {
          // User stopped or lock fired — pop the user message and exit cleanly
          if (messages.length > 0 && messages[messages.length - 1]?.role === "user") messages.pop();
          return;
        }
        if (sr.error) throw new Error(sr.error);
        // Gate all post-stream work on session still being valid (lock may have fired)
        if (!session) {
          if (messages.length > 0 && messages[messages.length - 1]?.role === "user") messages.pop();
          return;
        }
        _streamedReplyEl = sr.replyEl;
        data = { ok: true, message: sr.fullText, usage: sr.usage, cut: sr.cut };
        break;
      }
      data = await res.json();
      if (data.ok || data.error !== "rate_limit") break;
      // Rate limited — wait and retry silently
      if (convMode) setConvState("thinking");
      await sleep(3000 * (attempt + 1));
      if (!convChatAbort) { // Stop was clicked during retry sleep
        if (messages.length > 0 && messages[messages.length - 1]?.role === "user") messages.pop();
        return;
      }
    }
    convChatAbort = null;
    if (!_streamedReplyEl) thinking.remove();
    if (!data.ok) {
      if (["rate_limit", "memory_overflow", "daily_cap_exceeded"].includes(data.error)) throw codedError(data.error, data.detail || data.error);
      throw new Error(data.detail || data.error || "Chat failed");
    }

    // Update cache status badge and live context indicator
    if (data.usage) {
      const cacheRead = data.usage.cache_read_input_tokens || 0;
      const cacheWrite = data.usage.cache_creation_input_tokens || 0;
      if (cacheRead > 0) {
        cacheBadge.textContent = t("everyday.cache-hit");
        cacheBadge.className = "cache-badge hit";
        cacheBadge.title = t("tooltip.cache-hit");
        cacheBadge.classList.remove("hidden");
      } else if (cacheWrite > 0) {
        cacheBadge.textContent = t("everyday.cache-new");
        cacheBadge.className = "cache-badge miss";
        cacheBadge.title = t("tooltip.cache-miss");
        cacheBadge.classList.remove("hidden");
      }
      // If both are 0, leave hidden — no useful data to show

      // Update context badge: total = non-cached input + cached reads/writes
      // (Anthropic returns cache tokens separately from input_tokens)
      const totalInput = (data.usage.input_tokens || 0)
        + (data.usage.cache_read_input_tokens || 0)
        + (data.usage.cache_creation_input_tokens || 0);
      if (totalInput > 0) {
        _contextTokens = totalInput;
        // Derive the history portion of this turn so the badge can keep using it
        // as a stable estimate when memory bytes change (archive toggle, edits).
        const memBytesNow = archiveMode === 1 ? _workingBytes + _archiveBytes : _workingBytes;
        const memTokensNow = Math.round(memBytesNow / 4);
        _historyTokens = Math.max(0, totalInput - memTokensNow);
        updateMemoryBadge(_workingBytes);
      }
    }

    // Cut off mid-block: drop the unfinished block so its raw text never shows.
    if (data.cut) data.message = dropUnfinishedBlock(data.message);
    const { text: replyText, writeProposals, disambiguation, compactRequest, sources } = parseResponse(data.message);
    let replyEl = _streamedReplyEl || null;
    if (replyText && !replyEl) {
      replyEl = appendMessage("assistant", replyText);
      if (!disambiguation && writeProposals.length === 0) appendSourcesFooter(replyEl, replyText, userText, sources);
    } else if (replyEl) {
      if (replyText) {
        // Re-render with link detection and <memory-write> stripped
        replyEl.textContent = "";
        renderWithLinks(replyEl, replyText);
        if (!disambiguation && writeProposals.length === 0) appendSourcesFooter(replyEl, replyText, userText, sources);
      } else {
        // Write-only response — nothing to display, remove the streaming element
        replyEl.remove();
        replyEl = null;
      }
    }
    if (replyText) messages.push({ role: "assistant", content: replyText });
    if (replyEl && replyText) appendPhotoChips(replyEl, replyText);

    if (data.cut) {
      appendMessage("system", t("error.reply-cut"));
      if (convMode) showToast(t("error.reply-cut"));
    }

    if (_journalFinishPending) {
      _journalFinishPending = false;
      if (writeProposals.length === 0) {
        appendMessage("system", t("everyday.journal-not-saved"));
      }
    }

    // Warn every 5 exchanges (10 messages) that context is getting long
    if (!convMode && messages.length > 0 && messages.length % 10 === 0) {
      appendContextWarning();
    }

    // Auto-suggest archive search if nothing found and archive not already on
    const notFound = /I don't see anything about|don't have anything on|not in your memory|nothing.*memory files/i.test(replyText);
    if (notFound && !convMode) {
      const hint = document.createElement("div");
      hint.className = "archive-hint";
      if (archiveMode === 0) {
        hint.innerHTML = `<button class="archive-hint-btn">${escapeHtml(t("everyday.hint-archive"))}</button><button class="archive-hint-btn recall-hint-btn">${escapeHtml(t("everyday.hint-cold"))}</button>`;
        hint.querySelector(".archive-hint-btn").addEventListener("click", () => {
          hint.remove();
          archiveMode = 1;
          localStorage.setItem("whoszoo_archive", "1");
          updateArchiveBtn();
          const lastUserMsg = [...messages].reverse().find(m => m.role === "user");
          if (lastUserMsg) sendMessage(typeof lastUserMsg.content === "string" ? lastUserMsg.content : lastUserMsg.content[0]?.text || "");
        });
        hint.querySelector(".recall-hint-btn").addEventListener("click", () => {
          hint.remove();
          const lastUserMsg = [...messages].reverse().find(m => m.role === "user");
          const q = lastUserMsg ? (typeof lastUserMsg.content === "string" ? lastUserMsg.content : lastUserMsg.content[0]?.text || "") : "";
          inputEl.value = `/recall ${q}`;
          inputEl.dispatchEvent(new Event("input"));
          sendMessage(`/recall ${q}`);
        });
      } else {
        hint.innerHTML = `<button class="archive-hint-btn recall-hint-btn">${escapeHtml(t("everyday.hint-cold"))}</button>`;
        hint.querySelector(".recall-hint-btn").addEventListener("click", () => {
          hint.remove();
          const lastUserMsg = [...messages].reverse().find(m => m.role === "user");
          const q = lastUserMsg ? (typeof lastUserMsg.content === "string" ? lastUserMsg.content : lastUserMsg.content[0]?.text || "") : "";
          inputEl.value = `/recall ${q}`;
          inputEl.dispatchEvent(new Event("input"));
          sendMessage(`/recall ${q}`);
        });
      }
      messagesEl.appendChild(hint);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    if (disambiguation) {
      pendingDisambig = disambiguation;
      if (!convMode) showDisambigButtons(disambiguation);
    }

    if (compactRequest) {
      const crFile = compactRequest.file || null;
      const crSection = compactRequest.section || null;
      if (crSection) {
        appendMessage("system", t("everyday.analyzing-verbosity", { section: crSection }));
        runCompactSection(crFile, crSection);
      }
    }

    if (writeProposals.length > 0) {
      const validWrites = writeProposals.filter(p => !p._parseError);
      // Attach captured image to addPhoto proposals, then clear the stash.
      // Only the first addPhoto in a turn gets the image — multiple addPhoto
      // proposals from one send cannot be reliably matched to distinct images.
      let addPhotoCount = 0;
      for (const p of validWrites) {
        if (p.action === "addPhoto" && _lastSentImage) {
          addPhotoCount++;
          if (addPhotoCount === 1) {
            p._imageData = _lastSentImage.base64;
            p._imageMimeType = _lastSentImage.mimeType;
          } else {
            p._multiPhotoWarning = true; // prompt user to retry one at a time
          }
        }
      }
      _lastSentImage = null;
      const parseErrorCount = writeProposals.length - validWrites.length;
      if (validWrites.length === 0) {
        appendMessage("system", t("everyday.write-cut-off"));
      } else {
        if (parseErrorCount > 0) {
          appendMessage("system", t("everyday.write-parse-skipped", { n: parseErrorCount, total: writeProposals.length }));
        }
        writeQueueTotal = validWrites.length;
        writeQueue = validWrites.slice(1);
        pendingWrite = validWrites[0];
        showPreview(pendingWrite);
        setJournalMode(false);
        noSpeechCount = 0;
        if (convMode) {
          stopConvRecognition();
          setConvState("paused");
          convOverlay.classList.add("conv-overlay--minimized");
          const speakMsg = writeQueueTotal > 1
            ? t("everyday.updates-ready-many", { n: writeQueueTotal })
            : t("everyday.update-ready");
          await speakText(speakMsg);
        }
      }
    } else if (convMode && !compactRequest) {
      await speakText(replyText, brief);
    }
  } catch (err) {
    convChatAbort = null;
    thinking.remove();
    _journalFinishPending = false;
    // If we pushed the user message but got no assistant reply, pop it so the
    // next retry doesn't send a doubled user turn to Claude
    if (messages.length > 0 && messages[messages.length - 1]?.role === "user") {
      messages.pop();
    }
    if (err.name === "AbortError") return; // user hard-stopped; state already set by hardStopConv/exitConvMode
    // One plain message, kept in the chat in voice mode too so it's still
    // there after leaving the voice screen.
    showErrorMessage(err, () => {
      // Resend this exact turn: its own bubbles go (sendMessage adds them
      // again), its files come back, and its history entries aren't doubled.
      if (userBubble) userBubble.remove();
      if (thumbsBubble) thumbsBubble.remove();
      attachmentsInHistory.length = Math.min(attachmentsInHistory.length, historyAttachCount);
      if (sentAttachments.length) pendingAttachments = sentAttachments.slice();
      sendMessage(userText, brief);
    });
    if (convMode) {
      // The voice screen covers the chat: a tone and a toast say it out loud.
      setConvState("idle");
      playErrorTone();
      showToast(t(classifyError(err)));
    }
    if (err.code === "session_ended") lockApp();
  } finally {
    sendBtn.classList.remove("hidden");
    stopBtn.classList.add("hidden");
  }
}

// SHA-256 hex digest via Web Crypto. Used as an optimistic-concurrency token
// for /insertSection so the worker can reject a stale write.
async function _sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

// Detects an optimistic-concurrency conflict response (HTTP 409 with
// { conflict: true, error }) from any of /replaceSection, /deleteSection,
// /compactSection, /patchMemoryFile, or /insertSection. Renders a banner
// inside the provided container with a Reload button that calls the
// supplied onReload callback (which is responsible for re-fetching fresh
// content and re-rendering whatever editor surface is open). Returns
// true if it handled a conflict, false otherwise — so the caller can
// short-circuit its normal success-or-error path with one if-check.
async function handleConflict(response, data, opts) {
  if (response.ok || !data || !data.conflict) return false;
  const container = opts && opts.container ? opts.container : document.body;
  // Reuse any existing banner inside the same container — don't stack.
  const existing = container.querySelector(":scope > .conflict-banner");
  if (existing) existing.remove();
  const banner = document.createElement("div");
  banner.className = "conflict-banner";
  banner.setAttribute("role", "alert");
  banner.setAttribute("aria-live", "assertive");
  const text = document.createElement("span");
  text.className = "conflict-banner-text";
  text.textContent = `⚠ ${data.error || "This record was changed in another tab."}`;
  const reloadBtn = document.createElement("button");
  reloadBtn.type = "button";
  reloadBtn.className = "conflict-banner-reload";
  reloadBtn.textContent = t("everyday.conflict-reload");
  const dismissBtn = document.createElement("button");
  dismissBtn.type = "button";
  dismissBtn.className = "conflict-banner-dismiss";
  dismissBtn.textContent = t("everyday.conflict-dismiss");
  reloadBtn.addEventListener("click", async () => {
    reloadBtn.disabled = true;
    dismissBtn.disabled = true;
    try {
      if (opts && typeof opts.onReload === "function") await opts.onReload();
    } finally {
      banner.remove();
    }
  });
  dismissBtn.addEventListener("click", () => banner.remove());
  banner.append(text, reloadBtn, dismissBtn);
  container.prepend(banner);
  return true;
}

// Claude occasionally wraps a memory write in a tool-call envelope instead of
// emitting <memory-write>. The exact shape has been malformed a DIFFERENT way
// each time it's turned up in production:
//   1. <invoke name="memory_write">…</invoke>            (underscore)
//   2. <function_call><invoke name="memory-write">…</function_calls>
//                                                        (hyphen + plural close)
//   3. <function_call>\ninvoke name="memory_write">…     (opening "<" missing)
// Each was previously patched by widening a regex, and each time a new shape
// appeared that the widened regex still missed — with real cost, since a miss
// means the write silently doesn't happen and the raw JSON leaks into the chat.
//
// So this anchors on the one thing every variant has in common and that no
// ordinary prose contains: the name="memory_write" marker. From there it takes
// the balanced JSON object that follows and the envelope tags around it,
// without needing the surrounding markup to be well-formed at all.
//
// Returns { body, start, stop } — body is the JSON text, [start, stop) is the
// span to hide from the visible reply — or null if there's no marker.
function extractEnvelopeWrite(raw) {
  const marker = /name\s*=\s*["']?memory[-_]?write["']?/i.exec(raw);
  if (!marker) return null;

  const braceStart = raw.indexOf("{", marker.index + marker[0].length);
  if (braceStart === -1) return null;

  // String-aware brace matching: a brace inside a JSON string value (e.g. a
  // note containing "{") must not terminate the object early.
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let i = braceStart; i < raw.length; i++) {
    const ch = raw[i];
    if (esc) { esc = false; continue; }
    if (ch === "\\") { esc = true; continue; }
    if (ch === '"') { inStr = !inStr; continue; }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) { end = i + 1; break; }
  }
  // Never balanced means the response really was cut off mid-write. Hand back
  // the partial anyway so the caller reports a parse error the user can act on,
  // rather than the proposal disappearing with no explanation.
  const bodyEnd = end === -1 ? raw.length : end;

  // Widen the hidden span back to the outermost envelope tag near the marker,
  // so an outer <function_call> doesn't survive as visible junk.
  let start = marker.index;
  for (const m of raw.slice(0, marker.index).matchAll(/<\/?(?:function_calls?|tool_calls?|invoke)\b/gi)) {
    if (marker.index - m.index <= 200) { start = m.index; break; }
  }
  // Variant 3 above: with the "<" missing there is no tag to match, leaving a
  // bare "invoke" token immediately before the marker.
  if (start === marker.index) {
    const bare = /(?:^|\n)[ \t]*(?:<\s*)?(?:invoke|function_calls?|tool_calls?)[ \t]*$/i.exec(raw.slice(0, marker.index));
    if (bare) start = bare.index + bare[0].search(/\S/);
  }

  // Swallow any trailing close tags so no orphan (e.g. </function_call>)
  // survives after the JSON is removed.
  let stop = bodyEnd;
  const tail = /^\s*(?:<\/?(?:function_calls?|tool_calls?|invoke)\s*\/?>\s*)+/i.exec(raw.slice(stop));
  if (tail) stop += tail[0].length;

  return { body: raw.slice(braceStart, bodyEnd), start, stop };
}

// ---- Parse Claude response ----
function dropUnfinishedBlock(raw) {
  const open = raw.match(/<(memory[-_]write|sources|disambiguation|compact-request)>(?![\s\S]*<\/\1>)/);
  return (open ? raw.slice(0, open.index) : raw).replace(/<[a-z_-]*$/i, "").trimEnd();
}

function parseResponse(raw) {
  let text = raw;
  let writeProposals = [];
  let disambiguation = null;

  // Defensive parser: collect ALL <memory-write> blocks in the response.
  // Claude occasionally drifts to underscores or to a tool-call envelope; the
  // envelope case is handled by extractEnvelopeWrite() above, which anchors on
  // the name="memory_write" marker rather than trying to match the (repeatedly
  // malformed) surrounding tags. Only one envelope write is recovered per
  // response — the canonical <memory-write> path stays the multi-block one.
  const rawBlockBodies = [];
  let envelopeSpan = null;
  for (const m of raw.matchAll(/<memory-write>([\s\S]*?)<\/memory-write>/g)) rawBlockBodies.push(m[1]);
  if (rawBlockBodies.length === 0)
    for (const m of raw.matchAll(/<memory_write>([\s\S]*?)<\/memory_write>/g)) rawBlockBodies.push(m[1]);
  if (rawBlockBodies.length === 0) {
    const envelope = extractEnvelopeWrite(raw);
    if (envelope) {
      rawBlockBodies.push(envelope.body);
      envelopeSpan = envelope;
    }
  }
  if (rawBlockBodies.length > 0) {
    // The envelope path cuts an exact character span (computed from the raw
    // text) rather than re-matching tags, so nothing depends on the markup
    // being well-formed. `text` still equals `raw` here whenever envelopeSpan
    // is set, because the two canonical replacements below only fire when
    // their own tags matched — and if they had, we'd never have looked for an
    // envelope in the first place.
    text = envelopeSpan
      ? (raw.slice(0, envelopeSpan.start) + raw.slice(envelopeSpan.stop)).trim()
      : text
          .replace(/<memory-write>[\s\S]*?<\/memory-write>/g, "")
          .replace(/<memory_write>[\s\S]*?<\/memory_write>/g, "")
          .trim();
    for (const rawBody of rawBlockBodies) {
      let body = rawBody.trim();
      const paramMatch = body.match(/<parameter[^>]*>([\s\S]*?)<\/parameter>/);
      if (paramMatch) body = paramMatch[1].trim();
      const codeFence = body.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (codeFence) body = codeFence[1].trim();
      const jsonExtract = body.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
      if (jsonExtract) body = jsonExtract[1].trim();
      try { writeProposals.push(JSON.parse(body)); }
      catch { writeProposals.push({ _parseError: true }); }
    }
  }

  const disambigMatch = raw.match(/<disambiguation>([\s\S]*?)<\/disambiguation>/);
  if (disambigMatch) {
    text = text.replace(/<disambiguation>[\s\S]*?<\/disambiguation>/, "").trim();
    try { disambiguation = JSON.parse(disambigMatch[1].trim()); } catch {}
  }

  let compactRequest = null;
  const compactMatch = raw.match(/<compact-request>([\s\S]*?)<\/compact-request>/);
  if (compactMatch) {
    text = text.replace(/<compact-request>[\s\S]*?<\/compact-request>/, "").trim();
    try { compactRequest = JSON.parse(compactMatch[1].trim()); } catch {}
  }

  let sources = null;
  const sourcesMatch = raw.match(/<sources>([\s\S]*?)<\/sources>/);
  if (sourcesMatch) {
    text = text.replace(/<sources>[\s\S]*?<\/sources>/, "").trim();
    try {
      const parsed = JSON.parse(sourcesMatch[1].trim());
      if (Array.isArray(parsed)) sources = parsed;
    } catch {}
  }

  // Left-overs around a save: envelope tags, a stray code fence, and "Saved."
  // (nothing is saved until the user confirms).
  if (writeProposals.length > 0) {
    text = text
      .replace(/<\/?(?:function_calls?|tool_calls?|invoke|parameter)\b[^>\n]*>?/gi, "")
      .replace(/^[ \t]*```\w*[ \t]*$/gm, "")
      .replace(/^[ \t]*(?:saved|done|all set)[.!]*[ \t]*$/gim, "")
      .replace(/\n{3,}/g, "\n\n").trim();
  }

  return { text, writeProposals, disambiguation, compactRequest, sources };
}

// ---- Disambiguation buttons ----
function showDisambigButtons(disambiguation) {
  const el = document.createElement("div");
  el.className = "message assistant disambig-buttons";
  disambiguation.options.forEach((name, i) => {
    const btn = document.createElement("button");
    btn.className = "disambig-btn";
    btn.textContent = `${i + 1}. ${name}`;
    btn.addEventListener("click", () => {
      el.remove();
      pendingDisambig = null;
      const query = `${disambiguation.query} — specifically ${name}`;
      sendMessage(query, false);
    });
    el.appendChild(btn);
  });
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// ---- Context Warning ----
// ---- /transfer: hand the conversation to another device ----
// What travels: the chat as shown (plain text per bubble — every bubble is
// rendered from plain text, so nothing is ever re-inserted as HTML) plus
// Claude's history with attachment data replaced by a short note. The
// sending device keeps its copy. Worker side: saveTransfer/peekTransfer/claimTransfer.
const TRANSFER_DEVICE_KEY = "whoszoo_device_id";
const TRANSFER_ATTACHMENT_NOTE = {
  image: "[Photo attached on the other device — not transferred]",
  document: "[File attached on the other device — not transferred]",
};

function transferDeviceId() {
  try {
    const existing = localStorage.getItem(TRANSFER_DEVICE_KEY);
    if (existing) return existing;
  } catch {}
  let id;
  try { id = crypto.randomUUID(); } catch {}
  if (!id) id = Array.from({ length: 4 }, () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0")).join("");
  try { localStorage.setItem(TRANSFER_DEVICE_KEY, id); } catch {}
  return id;
}

function transferDeviceLabel() {
  const ua = navigator.userAgent || "";
  if (/iPad/.test(ua) || (isIOS() && !/iPhone|iPod/.test(ua))) return "tablet";
  if (isIOS() || /Mobile|Android.*Mobile/.test(ua)) return "phone";
  if (/Android/.test(ua)) return "tablet";
  return "computer";
}

// Empty text blocks are dropped: Anthropic rejects them, which would break
// every later question on the receiving device.
function stripAttachmentData(msgs) {
  return msgs.map((m) => {
    if (!Array.isArray(m.content)) return { role: m.role, content: m.content };
    const blocks = m.content
      .map((b) => TRANSFER_ATTACHMENT_NOTE[b.type]
        ? { type: "text", text: TRANSFER_ATTACHMENT_NOTE[b.type] }
        : { type: "text", text: String(b.text ?? "") })
      .filter((b) => b.text.trim());
    return { role: m.role, content: blocks.length ? blocks : "(empty message)" };
  });
}

const TRANSFER_SKIP_SELECTOR = "button, img, .sources-bar, .sources-results, .sources-zero, .photo-inline-label, .photo-inline-strip";
function captureScreenTranscript() {
  const out = [];
  for (const el of messagesEl.children) {
    if (el.classList.contains("context-divider")) { out.push({ kind: "divider", text: "" }); continue; }
    if (!el.classList.contains("message") || el.classList.contains("thinking")) continue;
    if (el.classList.contains("attachment-msg")) { out.push({ kind: "user", text: t("transfer.photo-note") }); continue; }
    const kind = ["user", "assistant", "system"].find((k) => el.classList.contains(k));
    if (!kind) continue;
    const clone = el.cloneNode(true);
    clone.querySelectorAll(TRANSFER_SKIP_SELECTOR).forEach((n) => n.remove());
    const text = clone.textContent.trim();
    if (!text || (kind === "user" && text.toLowerCase() === "/transfer")) continue; // the command's own echo
    const item = { kind, text };
    if (el.dataset.transferSources) {
      try {
        const src = JSON.parse(el.dataset.transferSources);
        const list = Array.isArray(src.s)
          ? src.s.filter((c) => c && typeof c.file === "string" && typeof c.section === "string")
              .slice(0, 20).map((c) => ({ file: c.file, section: c.section }))
          : null;
        Object.assign(item, { sources: list, query: String(src.q || ""), verify: src.v !== false });
      } catch {}
    }
    out.push(item);
  }
  return out;
}

function buildTransferPayload() {
  return {
    messages: stripAttachmentData(messages),
    screen: captureScreenTranscript(),
    contextTokens: _contextTokens,
    historyTokens: _historyTokens,
    archiveMode,
    attachments: attachmentsInHistory.map((a) => ({ name: String(a.name), type: String(a.type) })),
    fromLabel: transferDeviceLabel(),
    fromDeviceId: transferDeviceId(),
  };
}

async function sendTransfer({ quiet = false } = {}) {
  const say = (key) => (quiet ? showToast(t(key)) : appendMessage("system", t(key)));
  const payload = buildTransferPayload();
  if (!payload.messages.length && !payload.screen.length) { say("transfer.nothing"); return false; }
  try {
    const res = await api("/transfer", "POST", payload);
    if (res.ok) { say("transfer.sent"); return true; }
    say(res.status === 413 ? "transfer.too-large" : "transfer.failed");
  } catch {
    say("transfer.failed");
  }
  return false;
}

// Picking up: after every unlock and when the app comes back to the
// foreground. Never in voice/journal mode or while a reply streams, never for
// this device's own transfer, and at most once per transfer after "Not now".
let _transferDismissedAt = null;
let _transferCheckOnExit = false; // set by ↺ Context Reset in voice mode
const TRANSFER_DISMISSED_KEY = "whoszoo_transfer_dismissed"; // survives a reload, not a closed tab

function transferDismissed(sentAt) {
  if (sentAt === _transferDismissedAt) return true;
  try { return sessionStorage.getItem(TRANSFER_DISMISSED_KEY) === String(sentAt); } catch { return false; }
}

// Moments when replacing the conversation would mix two conversations up.
function transferBusy() {
  return convMode || journalDictating || Boolean(pendingWrite)
    || Boolean(stopBtn && !stopBtn.classList.contains("hidden"));
}

function formatTransferAge(ms) {
  const min = Math.floor(Math.max(0, ms) / 60000);
  if (min < 1) return t("transfer.age.now");
  if (min < 60) return t("transfer.age.min", { n: min });
  return t("transfer.age.h", { n: Math.floor(min / 60) });
}

async function checkPendingTransfer() {
  if (!session || transferBusy()) return;
  if (document.getElementById("transfer-card")) return;
  try {
    const res = await api("/transfer", "GET");
    if (!res.ok) return;
    const meta = await res.json();
    if (!meta || !meta.pending || meta.fromDeviceId === transferDeviceId()) return;
    if (transferDismissed(meta.sentAt)) return;
    if (!session || transferBusy() || document.getElementById("transfer-card")) return;
    showTransferCard(meta);
  } catch {}
}

function transferFromText(label) {
  return t("transfer.from." + (["computer", "phone", "tablet"].includes(label) ? label : "computer"));
}

function showTransferCard(meta) {
  const card = document.createElement("div");
  card.id = "transfer-card";
  card.className = "archive-hint";
  const line = document.createElement("span");
  line.className = "transfer-card-text";
  line.textContent = t("transfer.card", { device: transferFromText(meta.fromLabel), age: formatTransferAge(Date.now() - meta.sentAt) });
  const open = document.createElement("button");
  open.id = "transfer-open";
  open.className = "archive-hint-btn";
  open.textContent = t("transfer.open");
  const later = document.createElement("button");
  later.id = "transfer-not-now";
  later.className = "archive-hint-btn recall-hint-btn";
  later.textContent = t("transfer.not-now");
  open.addEventListener("click", () => {
    if (transferBusy()) return; // a reply or a memory update is in progress: try again after
    open.disabled = true;
    openTransfer();
  });
  later.addEventListener("click", () => {
    _transferDismissedAt = meta.sentAt;
    try { sessionStorage.setItem(TRANSFER_DISMISSED_KEY, String(meta.sentAt)); } catch {}
    card.remove();
    pruneSinceCard();
  });
  card.append(line, open, later);
  // At start-up, before any conversation, it is a row of the Since last time
  // card; later in a conversation it goes at the bottom where it is seen.
  if (_sinceStartup && messages.length === 0) { setSinceRow("transfer", card); return; }
  // Don't pull the chat down if Hans is reading further up.
  const atBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 80;
  messagesEl.appendChild(card);
  if (atBottom) messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function openTransfer() {
  const card = document.getElementById("transfer-card");
  let data = null;
  let status = 0;
  try {
    const res = await api("/transferClaim", "POST");
    status = res.status;
    data = res.ok ? await res.json() : null;
  } catch {}
  const tr = data && data.ok ? data.transfer : null;
  if (!tr && status !== 404) {
    // Network error or server trouble: it is still waiting, so keep the card.
    const open = document.getElementById("transfer-open");
    if (open) open.disabled = false;
    appendMessage("system", t("transfer.open-failed"));
    return;
  }
  if (card) card.remove();
  if (!tr) { appendMessage("system", t("transfer.gone")); return; }
  messagesEl.innerHTML = "";
  for (const item of Array.isArray(tr.screen) ? tr.screen : []) {
    if (item.kind === "divider") appendContextDivider();
    else if (["user", "assistant", "system"].includes(item.kind)) {
      const text = String(item.text ?? "");
      const el = appendMessage(item.kind, text);
      if ("sources" in item) appendSourcesFooter(el, text, String(item.query || ""), Array.isArray(item.sources) ? item.sources : null, item.verify !== false);
    }
  }
  messages = Array.isArray(tr.messages) ? tr.messages : [];
  _contextTokens = Number(tr.contextTokens) || 0;
  _historyTokens = Number(tr.historyTokens) || 0;
  attachmentsInHistory = Array.isArray(tr.attachments) ? tr.attachments : [];
  pendingRecallContext = null;
  pendingDisambig = null; // a "which person?" prompt from the old conversation must not catch the next answer
  if ((tr.archiveMode === 1 ? 1 : 0) !== archiveMode) _toggleArchive();
  updateContextAttachBar();
  updateVaultBar();
  updateMemoryBadge(_workingBytes);
  appendMessage("system", t("transfer.continued", { device: transferFromText(tr.fromLabel), age: formatTransferAge(Date.now() - tr.sentAt) }));
}

function appendContextWarning() {
  const exchanges = messages.length / 2;
  const el = document.createElement("div");
  el.className = "context-warning";
  el.innerHTML = `<button class="context-reset-btn">${escapeHtml(t("everyday.context-reset-btn"))}</button><span class="context-warning-text">${escapeHtml(t("everyday.context-warning", { n: exchanges }))}</span>`;
  el.querySelector(".context-reset-btn").addEventListener("click", () => { resetContext(); checkPendingTransfer(); });
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function resetContext(silent = false) {
  _sinceStartup = false;
  messages = [];
  _contextTokens = 0;
  _historyTokens = 0;
  pendingRecallContext = null;
  updateVaultBar();
  updateMemoryBadge(_workingBytes);
  if (!silent) appendContextDivider();
}

function appendContextDivider() {
  const divider = document.createElement("div");
  divider.className = "context-divider";
  divider.innerHTML = `<span class="context-divider-label">${escapeHtml(t("everyday.divider-label"))}</span><span class="context-divider-text">${escapeHtml(t("everyday.divider-text"))}</span>`;
  messagesEl.appendChild(divider);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// ---- Sources footer ----
const MEMORY_FILE_RE = /^(?:(archive|deeparchive)_)?(people|reflections|fragments|loops)\.md$/;

// "archive_people.md" used to render as plain PEOPLE — indistinguishable from
// an active-memory citation.
function sourceFileLabel(file) {
  const m = String(file || "").match(MEMORY_FILE_RE);
  if (!m) return String(file || "").replace(/\.md$/, "").toUpperCase();
  const tier = m[1] === "archive" ? "ARCHIVE · " : m[1] === "deeparchive" ? "DEEP · " : "";
  return tier + m[2].toUpperCase();
}

// Same preview shape /attributeSources builds server-side, so verified
// citations and fallback matches read alike.
function sourcePreview(sectionText) {
  return sectionText.replace(/\r\n/g, "\n").split("\n")
    .filter(l => l.trim() && !/^\s*##/.test(l))
    .slice(0, 3).join(" · ").slice(0, 120);
}

// Every memory file, in the order a misfiled citation is most likely to live.
const ALL_MEMORY_FILES = ["", "archive_", "deeparchive_"].flatMap(t =>
  ["people", "reflections", "fragments", "loops"].map(f => `${t}${f}.md`));

// One lookup: "found" (with preview), "ambiguous" (the name matches several
// records), "missing" (a definite 404), or "unverified" (could not check — a
// network or auth failure must never be reported as an absent record).
// resolved: set when the cited name was a sub-heading and the worker opened
// the record containing it — the card must then say WHICH record that is.
async function lookupSource(file, section) {
  // A stalled request must not leave "Checking sources…" up forever; a
  // timeout is just another "could not check".
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}&section=${encodeURIComponent(section)}`, "GET", null, true, ctrl.signal);
    if (res.status === 404) return { status: res.headers.get("X-Section-Ambiguous") === "1" ? "ambiguous" : "missing" };
    if (!res.ok) return { status: "unverified" };
    const resolvedRaw = res.headers.get("X-Resolved-Section");
    return {
      status: "found",
      preview: sourcePreview(await res.text()),
      ...(resolvedRaw && { resolved: decodeURIComponent(resolvedRaw) }),
    };
  } catch {
    return { status: "unverified" };
  } finally {
    clearTimeout(timer);
  }
}

async function verifyCitedSources(cited) {
  const seen = new Set();
  const unique = [];
  for (const s of cited || []) {
    if (!s || typeof s.section !== "string" || !s.section.trim()) continue;
    const key = `${s.file}::${s.section.trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ file: String(s.file || ""), section: s.section.trim() });
  }
  const checked = await Promise.all(unique.slice(0, 8).map(async s => {
    const first = MEMORY_FILE_RE.test(s.file) ? await lookupSource(s.file, s.section) : { status: "missing" };
    if (first.status !== "missing") return { ...s, ...first };
    // Absent from the cited file is not absent from memory: the answer may
    // have named the wrong file, or the record may have been archived since.
    // Look everywhere before saying it does not exist, and show where it is.
    // Only a whole-record match counts out here: a generic sub-heading
    // ("Family", "Timeline") that happens to be unique in some OTHER file is
    // almost certainly a different person's. It exists, so it is not
    // "missing" — but it does not identify the record the answer meant.
    const others = ALL_MEMORY_FILES.filter(f => f !== s.file);
    const results = (await Promise.all(others.map(f => lookupSource(f, s.section))))
      .map(r => (r.status === "found" && r.resolved ? { status: "ambiguous" } : r));
    if (results.some(r => r.status === "ambiguous")) return { ...s, status: "ambiguous" };
    const hit = results.findIndex(r => r.status === "found");
    if (hit >= 0) return { file: others[hit], section: s.section, ...results[hit] };
    if (results.some(r => r.status === "unverified")) return { ...s, status: "unverified" };
    return { ...s, status: "missing" };
  }));
  const pick = st => checked.filter(c => c.status === st);
  return {
    found: checked.filter(c => c.status === "found" || c.status === "unverified").map(({ status, ...c }) => c),
    missing: pick("missing"),
    ambiguous: pick("ambiguous"),
    unverified: pick("unverified").length,
  };
}

function appendSourcesFooter(msgEl, replyText, queryText = "", precomputedSources = null, verify = true) {
  // Remembered so /transfer can rebuild this footer on the other device
  // (same memory there, so the lookup works the same way).
  try { msgEl.dataset.transferSources = JSON.stringify({ s: precomputedSources, q: queryText, v: verify }); } catch {}
  const bar = document.createElement("div");
  bar.className = "sources-bar";
  const btn = document.createElement("button");
  btn.className = "sources-link";
  btn.textContent = t("everyday.src-view");

  function note(text) {
    const el = document.createElement("div");
    el.className = "sources-zero";
    el.textContent = text;
    bar.appendChild(el);
  }

  // missing: cited records that exist in no memory file at all.
  // ambiguous: cited names that don't identify one record, so none is shown.
  // unverified: how many shown cards could not be checked (network, session).
  // guessed: the answer cited nothing and these came from the name-matching
  // fallback — they must not look like citations, because they are not.
  // relabeled: the answer DID cite something, but no citation named a real
  // record (e.g. an invented group label like "Vehicle Details (Multiple
  // Entries)"), so these cards come from the content matcher instead.
  function renderSources(sourceList, { missing = [], ambiguous = [], unverified = 0, guessed = false, relabeled = [] } = {}) {
    btn.remove();
    const quote = list => list.map(m => `“${m.section}”`).join(", ");
    if (relabeled.length && sourceList.length) {
      note(t(relabeled.length === 1 ? "everyday.src-relabeled-one" : "everyday.src-relabeled-many", { names: quote(relabeled) }));
      guessed = false; missing = []; ambiguous = [];
    }
    if ((!sourceList || sourceList.length === 0) && missing.length === 0 && ambiguous.length === 0) {
      note(t("everyday.src-none"));
      return;
    }
    if (guessed && sourceList.length) {
      note(t("everyday.src-guessed"));
    }
    if (sourceList.length) {
      const listEl = document.createElement("div");
      listEl.className = "sources-results";
      sourceList.forEach(r => {
        const card = document.createElement("button");
        card.className = "delete-result-btn";
        card.innerHTML = `<span class="delete-result-file">${escapeHtml(sourceFileLabel(r.file))}</span> › <span class="delete-result-section">${escapeHtml(r.resolved ? `${r.resolved} — ${r.section}` : r.section)}</span>${r.preview ? `<span class="delete-result-preview">${escapeHtml(r.preview)}</span>` : ""}`;
        card.addEventListener("click", () => runEditSection(r.file, r.section));
        listEl.appendChild(card);
      });
      bar.appendChild(listEl);
    }
    if (unverified) {
      note(t(unverified === 1 ? "everyday.src-unverified-one" : "everyday.src-unverified-many", { n: unverified }));
    }
    if (ambiguous.length) {
      note(t("everyday.src-ambiguous", { names: quote(ambiguous) }));
    }
    if (missing.length) {
      note(t(missing.length === 1 ? "everyday.src-missing-one" : "everyday.src-missing-many", { names: quote(missing) }));
    }
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  btn.addEventListener("click", async () => {
    if (precomputedSources !== null && !verify) {
      renderSources(precomputedSources);
      return;
    }
    if (precomputedSources !== null) {
      // The answer's own citations are model output, not facts: check each one
      // against memory before showing it as a source. A record is only
      // called missing after every memory file has answered with a plain 404.
      btn.disabled = true;
      btn.textContent = t("everyday.src-checking");
      const { found, ...rest } = await verifyCitedSources(precomputedSources);
      // Not one citation names a real record: find the records that match
      // what the answer said, rather than showing a caution and nothing else.
      if (found.length === 0 && rest.missing.length + rest.ambiguous.length > 0) {
        btn.textContent = t("everyday.src-finding");
        try {
          const res = await api("/attributeSources", "POST", { replyText, queryText, includeArchive: archiveMode >= 1 });
          const data = await res.json();
          const matched = data.ok ? (data.sources || []) : [];
          if (matched.length) { renderSources(matched, { relabeled: [...rest.missing, ...rest.ambiguous] }); return; }
        } catch {}
      }
      renderSources(found, rest);
      return;
    }
    // Fallback: ask Haiku (only fires if Claude omitted the <sources> tag)
    btn.disabled = true;
    btn.textContent = t("everyday.src-finding");
    try {
      const res = await api("/attributeSources", "POST", { replyText, queryText, includeArchive: archiveMode >= 1 });
      const data = await res.json();
      renderSources(data.ok ? (data.sources || []) : [], { guessed: true });
    } catch {
      btn.disabled = false;
      btn.textContent = t("everyday.src-view");
    }
  }, { once: true });

  bar.appendChild(btn);
  msgEl.appendChild(bar);
}

function appendPhotoChips(msgEl, text) {
  if (!_recordsWithPhotos.size) return;
  for (const { section: name, filenames } of _recordsWithPhotos.values()) {
    if (!filenames.length) continue;
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    let re;
    try {
      re = new RegExp("(?<![\\p{L}\\p{N}])" + escaped + "(?![\\p{L}\\p{N}])", "u");
    } catch {
      // Fallback for Safari < 16.4 which doesn't support Unicode property lookbehind
      re = new RegExp("(?:^|[^\\w])" + escaped + "(?:[^\\w]|$)");
    }
    if (!re.test(text)) continue;
    // Label which record these photos belong to. Without it the strip renders
    // directly under the sources card and reads as belonging to whatever that
    // card names — so a photo of John Berry, matched because the reply happens
    // to mention him, looks like it belongs to an unrelated cited record. The
    // record name was previously only in img.alt, which a browser shows solely
    // when the image FAILS to load: invisible exactly when things work.
    const label = document.createElement("div");
    label.className = "photo-inline-label";
    label.textContent = name;
    msgEl.appendChild(label);
    const strip = document.createElement("div");
    strip.className = "photo-inline-strip";
    for (let i = 0; i < filenames.length; i++) {
      const wrap = document.createElement("div");
      wrap.className = "photo-thumb-wrap";
      const img = document.createElement("img");
      img.alt = name;
      const fn = filenames[i];
      const capturedIdx = i;
      fetchPhotoObjectUrl(fn).then(url => { if (url) img.src = url; });
      wrap.addEventListener("click", () => openLightbox(filenames, capturedIdx));
      wrap.appendChild(img);
      strip.appendChild(wrap);
    }
    msgEl.appendChild(strip);
  }
}

// ---- First-run welcome card ----
let _welcomeCardEl = null;

function dismissWelcomeCard() {
  if (!_welcomeCardEl) return;
  localStorage.setItem("whoszoo_welcomed", "1");
  _welcomeCardEl.remove();
  _welcomeCardEl = null;
}

function showWelcomeCard() {
  if (_welcomeCardEl) return;
  const card = document.createElement("div");
  card.className = "welcome-card";

  const dismiss = document.createElement("button");
  dismiss.className = "welcome-card-dismiss";
  dismiss.textContent = "✕";
  dismiss.title = t("tooltip.dismiss");
  dismiss.setAttribute("aria-label", t("tooltip.dismiss"));
  dismiss.addEventListener("click", dismissWelcomeCard);
  card.appendChild(dismiss);

  const titleEl = document.createElement("div");
  titleEl.className = "welcome-card-title";
  titleEl.textContent = t("everyday.welcome-title");
  card.appendChild(titleEl);

  const subEl = document.createElement("div");
  subEl.className = "welcome-card-sub";
  subEl.textContent = t("everyday.welcome-sub");
  card.appendChild(subEl);

  [
    ['💬', t("everyday.welcome-starter-1")],
    ['✏ ', t("everyday.welcome-starter-2")],
    ['💬', t("everyday.welcome-starter-3")],
  ].forEach(([emoji, text]) => {
    const btn = document.createElement("button");
    btn.className = "welcome-starter";
    btn.textContent = `${emoji} ${text}`;
    btn.addEventListener("click", () => {
      inputEl.value = text;
      inputEl.focus();
      inputEl.dispatchEvent(new Event("input"));
    });
    card.appendChild(btn);
  });

  _welcomeCardEl = card;
  const inputBar = document.querySelector(".input-bar");
  const inputRow = inputBar.querySelector(".input-row");
  inputBar.insertBefore(card, inputRow);
}

// ---- "A new version is ready" ----
//
// The app only picks up a new version when the page reloads, and a phone can
// keep a page alive for weeks: locking and unlocking never reloads it. So ask
// the worker which version it is (GET /version, free) and offer a refresh.
// Never refresh without a tap: that would wipe the chat.
const UPDATE_TRIED_KEY = "whoszoo_update_tried";
const UNSENT_TEXT_KEY = "whoszoo_unsent_text";
const VERSION_CHECK_EVERY = 10 * 60000;
let _versionCheckedAt = Date.now(); // the page has only just loaded
let _updateDismissedAt = 0;
let _updateBannerEl = null;
let reloadPage = () => location.reload();

function isNewerVersion(a, b) {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

async function checkNewVersion(now = false) {
  if (!session || transferBusy() || _updateBannerEl) return;
  if (!now && Date.now() - _versionCheckedAt < VERSION_CHECK_EVERY) return;
  if (Date.now() - _updateDismissedAt < 24 * 3600000) return;
  _versionCheckedAt = Date.now();
  try {
    const res = await api("/version", "GET");
    if (!res.ok) return;
    const { version } = await res.json();
    if (!version || !isNewerVersion(version, APP_VERSION)) return;
    // Refreshing for this version was already tried and the page is still old:
    // asking again would go round in circles.
    if (sessionStorage.getItem(UPDATE_TRIED_KEY) === version) return;
    if (session && !_updateBannerEl) showUpdateBanner(version);
  } catch {}
}

function showUpdateBanner(version) {
  dismissInstallBanner(false); // one bar at a time, and this one matters more
  const bar = document.createElement("div");
  bar.className = "install-banner update-banner";
  bar.setAttribute("role", "status");
  const text = document.createElement("span");
  text.className = "install-banner-text";
  text.textContent = t("update.ready");
  const btn = document.createElement("button");
  btn.className = "install-banner-btn";
  btn.textContent = t("update.btn");
  btn.addEventListener("click", () => {
    if (_busy || transferBusy()) { showToast(t("everyday.back-busy")); return; }
    if (pendingAttachments.length) { showToast(t("update.attached")); return; } // a reload can't keep files
    try {
      sessionStorage.setItem(UPDATE_TRIED_KEY, version);
      if (inputEl.value) sessionStorage.setItem(UNSENT_TEXT_KEY, inputEl.value);
    } catch {}
    reloadPage();
  });
  const close = document.createElement("button");
  close.className = "install-banner-dismiss";
  close.textContent = "✕";
  close.title = t("tooltip.dismiss");
  close.setAttribute("aria-label", t("tooltip.dismiss"));
  close.addEventListener("click", () => {
    _updateDismissedAt = Date.now();
    bar.remove();
    _updateBannerEl = null;
  });
  bar.append(text, btn, close);
  _updateBannerEl = bar;
  const inputBar = document.querySelector(".input-bar");
  inputBar.insertBefore(bar, inputBar.querySelector(".input-row"));
}

// A message half typed when Refresh was tapped comes back afterwards.
function restoreUnsentText() {
  try {
    const text = sessionStorage.getItem(UNSENT_TEXT_KEY);
    sessionStorage.removeItem(UNSENT_TEXT_KEY);
    if (text && !inputEl.value) inputEl.value = text;
  } catch {}
}
restoreUnsentText();

// ---- Install prompt (Chromium only, by design) ----
//
// Chromium fires `beforeinstallprompt` when the page meets its installability
// bar (manifest + icons + HTTPS + a registered service worker with a fetch
// handler — see frontend/sw.js, which exists solely to satisfy that last one).
// Capturing the event lets us offer installing inside the app instead of
// leaving it buried in the browser's ⋮ menu.
//
// iOS (every iPhone browser is WebKit) has no equivalent API, so a prompt
// cannot be triggered there. Since v1.9.6 the same banner shows the manual
// "tap Share → Add to Home Screen" steps instead, with no Install button
// (Hans's call, 2026-10-25 — earlier we chose to show nothing on iOS).
const INSTALL_DISMISSED_KEY = "whoszoo_install_dismissed";
let _installPromptEvent = null;
let _installBannerEl = null;
// Held from the start of startSession until it decides which single offer
// this visit gets.
let _installHeld = false;

function appIsInstalled() {
  // display-mode covers Chromium on desktop and Android; navigator.standalone
  // is the iOS equivalent. We never prompt on iOS, but someone who added it to
  // their home screen there must still never be nagged.
  try {
    if (window.matchMedia("(display-mode: standalone)").matches) return true;
  } catch {}
  return window.navigator.standalone === true;
}

function dismissInstallBanner(remember) {
  if (remember) { try { localStorage.setItem(INSTALL_DISMISSED_KEY, "1"); } catch {} }
  if (_installBannerEl) { _installBannerEl.remove(); _installBannerEl = null; }
}

function showInstallBanner() {
  if (_installBannerEl || _installHeld || _updateBannerEl) return;
  // No stashed event means Chromium either hasn't fired yet or considers the
  // app ineligible (or this isn't Chromium at all). Nothing to offer — except
  // on iOS, where the manual steps are the only way to install.
  const iosSteps = isIOS();
  if (!_installPromptEvent && !iosSteps) return;
  if (appIsInstalled()) return;
  if (chatScreen.classList.contains("hidden")) return;
  try { if (localStorage.getItem(INSTALL_DISMISSED_KEY)) return; } catch {}

  const bar = document.createElement("div");
  bar.className = "install-banner";

  const textEl = document.createElement("span");
  textEl.className = "install-banner-text";
  textEl.textContent = iosSteps ? t("install.ios-steps") : t("install.banner");
  bar.appendChild(textEl);

  if (!iosSteps) {
  const btn = document.createElement("button");
  btn.className = "install-banner-btn";
  btn.textContent = t("install.btn");
  btn.addEventListener("click", async () => {
    const evt = _installPromptEvent;
    if (!evt) { dismissInstallBanner(false); return; }
    // prompt() is single-use — the stashed event cannot be replayed, so drop
    // the reference before awaiting, whatever the user decides.
    _installPromptEvent = null;
    btn.disabled = true;
    try {
      evt.prompt();
      await evt.userChoice;
    } catch {}
    // On acceptance the `appinstalled` listener records it; on dismissal we
    // deliberately do NOT remember, since they engaged rather than refused.
    dismissInstallBanner(false);
  });
  bar.appendChild(btn);
  }

  const close = document.createElement("button");
  close.className = "install-banner-dismiss";
  close.textContent = "✕";
  close.title = t("tooltip.dismiss");
  close.setAttribute("aria-label", t("tooltip.dismiss"));
  // Explicit ✕ is a real refusal, so remember it and stop asking.
  close.addEventListener("click", () => dismissInstallBanner(true));
  bar.appendChild(close);

  _installBannerEl = bar;
  const inputBar = document.querySelector(".input-bar");
  const inputRow = inputBar.querySelector(".input-row");
  inputBar.insertBefore(bar, inputRow);
}

// Settings > "Install to home screen" — the recovery path for the banner
// above. The banner shows once and remembers an explicit dismissal
// (INSTALL_DISMISSED_KEY); without a way back in, a mistap on the tiny
// original dismiss button (fixed in v1.8.42, but the flag itself is
// permanent by design) or genuine indifference followed by a change of
// mind left no route back except clearing site data, which also drops the
// saved worker URL and biometric enrollment. This row is that route.
//
// beforeinstallprompt fires on every qualifying page load, not just once
// ever, so _installPromptEvent is normally populated again well before the
// user could navigate to Settings — reloading is enough to make this
// button work again even right after a dismissal.
function refreshInstallRow() {
  const row = document.getElementById("panel-install");
  if (!row) return;
  row.classList.remove("settings-action-row-unavailable");
  if (appIsInstalled()) {
    row.style.display = "";
    row.classList.add("settings-action-row-unavailable");
    row.innerHTML = `${t("settings.btn-install")} <span class="settings-action-chevron">${t("settings.install-done-badge")}</span>`;
    return;
  }
  // Shown even when _installPromptEvent isn't populated yet (Chromium simply
  // hasn't fired it this page load) so the row isn't hidden right when it's
  // most likely to be needed, straight after a dismissal.
  row.style.display = "";
  row.innerHTML = `${t("settings.btn-install")} <span class="settings-action-chevron">→</span>`;
}

document.getElementById("panel-install").addEventListener("click", async () => {
  try { localStorage.removeItem(INSTALL_DISMISSED_KEY); } catch {}
  // iOS can't prompt: show the manual steps (the row is the way back to them
  // after the banner was dismissed).
  if (isIOS()) { if (!appIsInstalled()) showToast(t("install.ios-steps"), { long: true }); return; }
  const evt = _installPromptEvent;
  if (!evt) {
    // Most likely cause: this page load hasn't received beforeinstallprompt
    // yet, or already consumed it earlier in this same session. The
    // dismissed flag is cleared either way, so a reload retries cleanly.
    showToast(t("settings.install-retry"));
    return;
  }
  _installPromptEvent = null;
  try {
    evt.prompt();
    await evt.userChoice;
  } catch {}
  dismissInstallBanner(false);
  refreshInstallRow();
});

// ---- Share the product (NOT this install) ----
//
// The URL is a hard-coded constant and this handler never reads WORKER_URL.
// That is deliberate and load-bearing: every user runs their own copy at their
// own address, so the one thing they can otherwise pass along is their address
// bar -- the login page to their own memory. Keeping the two apart structurally
// is why the wrong thing can't happen, rather than relying on the label alone.
//
// navigator.share() gets the native sheet on mobile (one tap into Messages or
// WhatsApp, which is the whole point of this feature); everything else falls
// back to the clipboard. The toast names whoszoo.app so the user can see WHAT
// was shared, which is the other half of keeping "share the product" and
// "share my app" from blurring together.
const SHARE_URL = "https://whoszoo.app";

// "Does navigator.share exist" is the WRONG question, and answering it that way
// shipped a bad desktop experience in v1.8.46. Chrome on Windows implements the
// API, so desktop users were sent into the OS share sheet -- which, for a
// text-only share (no `url` field), drops "Copy link" entirely and offers Teams,
// Outlook and Copilot instead. Worse, the clipboard path below was unreachable
// there, so its toast could never fire on a desktop at all.
//
// On a desktop the clipboard IS the useful target: one click and the message is
// ready to paste. A native sheet only earns its place where it means one tap
// into Messages or WhatsApp. (pointer: coarse) asks that actual question --
// is this a touch-primary device -- instead of sniffing the user agent.
//
// Fails to false, i.e. to the clipboard, which is the safe answer either way.
function isTouchPrimary() {
  try { return window.matchMedia("(pointer: coarse)").matches; }
  catch { return false; }
}

document.getElementById("panel-share").addEventListener("click", async () => {
  // One text blob, deliberately NOT share()'s separate `url` field. The
  // platform composes text and url however it likes and that varies by OS and
  // by target app, so the message would arrive shaped differently depending on
  // where it was sent. Composing it here means it reads the same everywhere:
  // one sentence, a blank line, a bare link. The cost is the rich link-preview
  // card some targets build from a `url`, which is a fair trade -- nearly every
  // target auto-linkifies a bare URL on its own line anyway.
  //
  // The URL still lives only in SHARE_URL and never in a locale string, so
  // there remains exactly one place it can point, across all four languages.
  const message = `${t("settings.share-message")}\n\n${SHARE_URL}`;
  if (navigator.share && isTouchPrimary()) {
    try {
      await navigator.share({ title: "WhosWhoZoo", text: message });
      return;
    } catch (err) {
      // AbortError = the user dismissed the sheet on purpose; copying behind
      // their back would be the wrong response. Any other failure (no
      // permission, unsupported target) falls through to the clipboard.
      if (err && err.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(message);
    showToast(t("settings.share-copied"));
  } catch {
    showToast(t("settings.share-failed"));
  }
});

window.addEventListener("beforeinstallprompt", (e) => {
  // Suppress Chromium's own mini-infobar so ours is the only offer shown.
  e.preventDefault();
  _installPromptEvent = e;
  // May fire before or after login; showInstallBanner() bails when the chat
  // screen isn't up, and startSession() calls it again once it is.
  showInstallBanner();
});

window.addEventListener("appinstalled", () => {
  _installPromptEvent = null;
  dismissInstallBanner(true);
  refreshInstallRow();
});

// Registering is what makes the install prompt possible at all. It caches
// nothing (see frontend/sw.js). Failure is non-fatal by design — an
// unsupported browser or a CSP that forbids worker-src should cost the user
// the install banner and nothing else.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

async function shouldShowWelcomeCard() {
  if (localStorage.getItem("whoszoo_welcomed")) return false;
  // Treat the old intro flag as "welcomed" so existing users don't see the card
  if (localStorage.getItem("whoszoo_intro_seen")) {
    localStorage.setItem("whoszoo_welcomed", "1");
    return false;
  }
  try {
    const res = await api("/getMemoryFile?filename=people.md", "GET");
    if (!res.ok) return true;
    const text = await res.text();
    const sectionCount = (text.match(/^## /gm) || []).length;
    return sectionCount < 2;
  } catch {
    return false;
  }
}

// ---- Messages UI ----

// ---- Plain-language errors (v1.9.16) ----
// A failed request becomes ONE message in the user's language, with Try again.
// The technical text stays one tap away behind Details, so a support
// screenshot still shows what happened.
function codedError(code, message, extra) {
  const e = new Error(message || code);
  e.code = code;
  if (extra) Object.assign(e, extra);
  return e;
}

// The browser's own words for "the request never reached the server":
// Chrome, Firefox, Safari, React Native-style, and a broken /chat stream.
const NETWORK_FAILURE = /Failed to fetch|NetworkError|network error|Load failed|Network request failed|Stream interrupted/i;

function classifyError(err) {
  const code = err && err.code;
  const msg = String((err && err.message) || "");
  if (code === "session_ended") return "error.session-ended";
  if (code === "daily_cap_exceeded") return "error.cap";
  if (code === "memory_overflow") return "error.memory-full";
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "error.offline";
  if (code === "rate_limit" || /overloaded|rate.?limit/i.test(msg)) return "error.busy";
  if (NETWORK_FAILURE.test(msg)) return "error.network";
  return "error.generic";
}

// The plain sentence alone, for places that already say what failed
// ("Archive failed: …").
function errorText(err) {
  // Short forms: these follow "Archive failed:", so no "your message" wording.
  // An unrecognised cause keeps its own text (often a useful server reason).
  const key = classifyError(err);
  if (key === "error.generic" || key === "error.memory-full") return String((err && err.message) || t("error.short.generic"));
  return t(key.replace("error.", "error.short."));
}

function showErrorMessage(err, retry) {
  const key = classifyError(err);
  const el = appendMessage("system", t(key));
  el.classList.add("message-error");
  const row = document.createElement("div");
  row.className = "error-actions";
  const addBtn = (cls, label, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `error-action-btn ${cls}`;
    b.textContent = label;
    b.addEventListener("click", onClick);
    row.appendChild(b);
    return b;
  };
  // No Try again where a retry is refused the same way: change something first.
  const retryable = !["error.session-ended", "error.cap", "error.memory-full"].includes(key);
  if (retry && retryable) addBtn("error-retry-btn", t("error.btn-retry"), () => { el.remove(); retry(); });
  if (key === "error.cap") addBtn("error-settings-btn", t("error.btn-settings"), () => { if (session) showSettingsPanel(); });
  const detail = String((err && err.message) || "").replace(/^Claude API error:\s*/, "");
  let details = null;
  if (detail && detail !== t(key)) {
    details = document.createElement("div");
    details.className = "error-details hidden";
    details.textContent = detail;
    addBtn("error-details-btn", t("error.btn-details"), () => details.classList.toggle("hidden"));
  }
  if (row.children.length) el.appendChild(row);
  if (details) el.appendChild(details);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return el;
}

// Two falling notes on the session AudioContext (already unlocked by the tap
// that started voice mode, so it plays on iOS too): "that didn't go through".
function playErrorTone() {
  try {
    const ctx = thinkingAudioCtx;
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    [[440, 0], [330, 0.18]].forEach(([freq, at]) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + at);
      env.gain.setValueAtTime(0, now + at);
      env.gain.linearRampToValueAtTime(0.14, now + at + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + at + 0.3);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now + at);
      osc.stop(now + at + 0.32);
    });
  } catch {}
}

function appendMessage(role, text) {
  const el = document.createElement("div");
  el.className = `message ${role}`;
  renderWithLinks(el, text);
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return el;
}

function renderWithLinks(el, rawText) {
  // Step 1: extract [label](url) markdown links → replace with null-byte placeholders
  const mdLinks = [];
  let text = rawText.replace(/\[([^\]]*)\]\((https?:\/\/[^)]+)\)/g, (_, label, url) => {
    const idx = mdLinks.length;
    mdLinks.push({ label, url: url.replace(/[.,;:!?)>\]]+$/, "") });
    return `\x00L${idx}\x00`;
  });

  // Step 2: strip bold/italic markdown (safe now — URLs already extracted)
  text = text
    .replace(/\*\*([\s\S]+?)\*\*/g, "$1")
    .replace(/\*([\s\S]+?)\*/g, "$1")
    .replace(/__([\s\S]+?)__/g, "$1");

  // Step 3: scan for placeholders and bare URLs, build segments
  const segments = [];
  let lastIdx = 0;
  const re = /\x00L(\d+)\x00|(https?:\/\/[^\s<>"'\x00]+)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIdx) segments.push({ type: "text", content: text.slice(lastIdx, m.index) });
    if (m[1] !== undefined) {
      segments.push({ type: "link", ...mdLinks[parseInt(m[1])] });
    } else {
      const url = m[2].replace(/[*.,;:!?)>\]]+$/, "");
      segments.push({ type: "link", label: url, url });
    }
    lastIdx = m.index + m[0].length;
    re.lastIndex = lastIdx;
  }
  if (lastIdx < text.length) segments.push({ type: "text", content: text.slice(lastIdx) });

  // Step 4: build DOM
  for (const seg of segments) {
    if (seg.type === "text") {
      el.appendChild(document.createTextNode(seg.content));
    } else {
      const a = document.createElement("a");
      a.href = seg.url;
      a.textContent = seg.label;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      el.appendChild(a);
    }
  }
}

// ---- Preview Panel ----
let _previewShown = null; // the save now on screen, so a slow check can't relabel the next one

const previewCount = () => writeQueueTotal > 1 ? `  ·  ${t("everyday.preview-count", { i: writeQueueTotal - writeQueue.length, n: writeQueueTotal })}` : "";
const headingOf = (section) => section.trim().split("\n")[0].replace(/^#+\s*(?:👤\s*)?/, "").trim();

// Says what saving a new section will really do. Mirrors insertSection() in
// the worker: an existing fragment or reflection is added to, and a finished
// loop is reopened. `records` is empty until the file has been read.
function labelInsert(proposal, section, records) {
  const file = proposal.filename || "";
  const key = titleKey(headingOf(section));
  const same = key && records.find((n) => titleKey(n.title) === key);
  const adds = same && (proposal.ifExists || "error") === "error" && /(^|_)(fragments|reflections)\.md$/.test(file);
  const reopens = proposal.ifExists === "reopen" || (same && same.closed);
  const titleEl = document.querySelector(".preview-title");
  titleEl.textContent = (adds ? t("everyday.preview-add", { file, section: same.title })
    : t(reopens ? "everyday.preview-reopen" : "everyday.preview-new", { file })) + previewCount();
  titleEl.className = "preview-title " + (adds ? "preview-title-update" : "preview-title-new");
}

function showPreview(proposal) {
  // Capture the file hash NOW (at show time) so the conflict guard covers the
  // window between Claude reading memory and the user tapping Save — not just
  // the milliseconds before the POST fires.
  // addPhoto proposals target an image filename, not a memory file — skip the fetch.
  if (proposal.action !== "addPhoto") {
    const fileText = (async () => {
      try {
        const r = await api(`/getMemoryFile?filename=${encodeURIComponent(proposal.filename || "")}`, "GET");
        if (r.ok) return await r.text();
      } catch {}
      return null;
    })();
    proposal._hashPromise = fileText.then((text) => (text === null ? null : _sha256Hex(text))).catch(() => null);
    if (proposal.action === "insertSection") fileText.then((text) => {
      if (text === null || _previewShown !== proposal) return;
      const records = parseNotes(proposal.filename || "", text);
      const ta = previewContent.querySelector("textarea");
      labelInsert(proposal, ta.value, records);
      ta.addEventListener("input", () => labelInsert(proposal, ta.value, records));
    }).catch(() => {});
  }
  _previewShown = proposal;

  const titleEl = document.querySelector(".preview-title");
  const file = proposal.filename || "";
  const section = proposal.section || "";
  const countStr = previewCount();
  if (proposal.action === "insertSection") {
    labelInsert(proposal, proposal.section || "", []);
  } else {
    titleEl.textContent = t("everyday.preview-update", { file, section }) + countStr;
    titleEl.className = "preview-title preview-title-update";
  }

  previewSummary.textContent = proposal.summary || "Proposed memory change";
  previewContent.textContent = "";
  previewContent.className = "preview-content preview-content-edit";

  if (proposal.action === "insertSection") {
    const ta = makeEditTextarea(proposal.section || "", "section", null);
    previewContent.appendChild(ta);
    ta.focus();
  } else if (proposal.action === "patchMemoryFile" && Array.isArray(proposal.ops)) {
    proposal.ops.forEach((op, i) => {
      const kind = op.op || "";
      const lbl = document.createElement("div");
      lbl.className = "preview-edit-label";
      let content = "";
      if (kind === "append-bullet") {
        lbl.textContent = `→ ${op.subsection || "Timeline"}`;
        content = `– **${op.date || ""}**: ${op.text || ""}`;
      } else if (kind === "append-lines") {
        lbl.textContent = `→ ${op.subsection || section}`;
        content = (op.lines || []).join("\n");
      } else if (kind === "replace-subsection") {
        lbl.textContent = `→ ${op.subsection || ""} (replace)`;
        content = op.text || "";
      } else if (kind === "replace-bullet") {
        lbl.textContent = `→ replace bullet`;
        content = op.new || "";
      } else if (kind === "set-field") {
        lbl.textContent = `→ ${op.field}`;
        content = op.value || "";
      } else if (kind === "delete-bullet") {
        lbl.textContent = `✕ delete bullet`;
        content = op.text || "";
      } else if (kind === "append-item") {
        lbl.textContent = `+ add item`;
        content = op.text || "";
      } else {
        lbl.textContent = kind;
        content = JSON.stringify(op);
      }
      previewContent.appendChild(lbl);
      previewContent.appendChild(makeEditTextarea(content, kind, i));
    });
    const first = previewContent.querySelector("textarea");
    if (first) first.focus();
  } else if (proposal.action === "addPhoto") {
    titleEl.textContent = t("everyday.preview-photo", { name: proposal.sectionName || proposal.personName || "" }) + countStr;
    titleEl.className = "preview-title preview-title-new";
    if (proposal._imageData) {
      const img = document.createElement("img");
      img.src = `data:${proposal._imageMimeType || "image/jpeg"};base64,${proposal._imageData}`;
      img.style.cssText = "max-width:100%; max-height:220px; border-radius:8px; display:block; margin:0 auto;";
      previewContent.appendChild(img);
    } else {
      const note = document.createElement("p");
      note.style.cssText = "color:var(--text-dim); text-align:center; padding:16px;";
      note.textContent = t("everyday.preview-photo-unavailable");
      previewContent.appendChild(note);
    }
  }

  previewOverlay.classList.remove("hidden");
}

function renderProposalText(proposal) {
  if (proposal.action === "insertSection") {
    return (proposal.section || "").trim();
  }
  if (proposal.action === "patchMemoryFile" && Array.isArray(proposal.ops)) {
    const lines = [];
    for (const op of proposal.ops) {
      const kind = op.op || "";
      const clean = s => String(s || "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*\*/g, "");
      if (kind === "append-bullet") {
        lines.push(`+ ${op.subsection || "Timeline"}: ${op.date || ""}: ${clean(op.text)}`);
      } else if (kind === "append-lines") {
        lines.push(`+ ${op.subsection || proposal.section || ""}:`);
        lines.push(...(op.lines || []).map(clean));
      } else if (kind === "replace-subsection") {
        lines.push(`↻ [${op.subsection || op.oldText || ""}]`);
        lines.push(clean(op.text || op.newText));
      } else if (kind === "replace-bullet") {
        lines.push(`was: ${clean(op.old || op.oldText)}`);
        lines.push(`now: ${clean(op.new || op.newText)}`);
      } else if (kind === "set-field") {
        lines.push(`${op.field}: ${op.value}`);
      } else if (kind === "delete-bullet") {
        lines.push(`✕ ${clean(op.text)}`);
      } else if (kind === "append-item") {
        lines.push(`+ ${clean(op.text)}`);
      } else {
        lines.push(JSON.stringify(op));
      }
    }
    return lines.join("\n");
  }
  return JSON.stringify(proposal, null, 2);
}

function makeEditTextarea(value, field, opIndex) {
  const ta = document.createElement("textarea");
  ta.className = "preview-edit-textarea";
  ta.value = value;
  if (opIndex !== null) ta.dataset.opIndex = opIndex;
  ta.dataset.field = field;
  ta.rows = Math.max(2, (value.match(/\n/g) || []).length + 2);
  return ta;
}

function collectEdits(proposal) {
  if (proposal.action === "insertSection") {
    const ta = previewContent.querySelector('[data-field="section"]');
    if (ta) proposal.section = ta.value.trim();
    return proposal;
  }
  if (proposal.action === "patchMemoryFile") {
    previewContent.querySelectorAll("[data-op-index]").forEach(ta => {
      const i = parseInt(ta.dataset.opIndex);
      const kind = ta.dataset.field;
      const op = proposal.ops[i];
      if (!op) return;
      const val = ta.value;
      if (kind === "append-bullet") {
        const m = val.match(/^–\s*\*\*(.+?)\*\*:\s*([\s\S]*)$/);
        if (m) { op.date = m[1].trim(); op.text = m[2].trim(); }
        else op.text = val.trim();
      } else if (kind === "append-lines") {
        op.lines = val.trimEnd().split("\n"); // blank lines between paragraphs stay
      } else if (kind === "replace-subsection") {
        op.text = val;
      } else if (kind === "replace-bullet") {
        op.new = val.trim();
      } else if (kind === "set-field") {
        op.value = val.trim();
      } else if (kind === "delete-bullet") {
        op.text = val.trim();
      } else if (kind === "append-item") {
        op.text = val.trim();
      }
    });
  }
  return proposal;
}

previewConfirm.addEventListener("click", async () => {
  if (!pendingWrite) return;

  // Shared queue-advance logic — used by addPhoto branch (early exits) and the
  // normal completion path at the bottom so both always advance the write queue.
  const advanceQueue = async () => {
    if (writeQueue.length > 0) {
      pendingWrite = writeQueue.shift();
      showPreview(pendingWrite);
      if (convMode) await speakText(t("everyday.saved-next", { i: writeQueueTotal - writeQueue.length, n: writeQueueTotal }));
      return;
    }
    writeQueueTotal = 0;
    if (convMode) resumeConvListening();
  };

  pendingWrite = collectEdits(pendingWrite);
  const savedSummary = renderProposalText(pendingWrite);
  const savedFile = pendingWrite.filename;
  // For insertSection, .section is the full markdown body; extract just the heading.
  // For patchMemoryFile, .section is already the heading string.
  const rawHeading = pendingWrite.action === "insertSection"
    ? pendingWrite.section.split('\n')[0].replace(/^#+\s*/, '').trim()
    : pendingWrite.section;
  const savedSection = rawHeading || null; // null = skip sources footer if heading extraction failed
  previewOverlay.classList.add("hidden");
  convOverlay.classList.remove("conv-overlay--minimized");
  clearJournalDraft();
  try {
    let res;
    // Use the hash captured when the proposal was shown — covers the full
    // window between Claude reading memory and the user tapping Save.
    let capturedHash = await (pendingWrite._hashPromise || Promise.resolve(null));
    if (!capturedHash && pendingWrite.action !== "addPhoto") {
      try {
        const r = await api(`/getMemoryFile?filename=${encodeURIComponent(pendingWrite.filename || "")}`, "GET");
        if (r.ok) capturedHash = await _sha256Hex(await r.text());
      } catch {}
    }
    if (pendingWrite.action === "addPhoto") {
      previewOverlay.classList.add("hidden");
      if (pendingWrite._multiPhotoWarning) {
        appendMessage("system", t("chat.photo-one-at-a-time"));
        pendingWrite = null;
        await advanceQueue();
        return;
      }
      if (!pendingWrite._imageData) {
        appendMessage("system", t("chat.photo-data-unavailable"));
        pendingWrite = null;
        await advanceQueue();
        return;
      }
      try {
        const upRes = await api("/uploadPhoto", "POST", {
          filename: pendingWrite.filename,
          imageBase64: pendingWrite._imageData,
          mimeType: pendingWrite._imageMimeType || "image/jpeg",
        });
        const upData = await upRes.json();
        if (!upData.ok) {
          if (upData.error === "r2_not_configured") {
            appendMessage("system", t("chat.photo-r2-required"));
          } else {
            appendMessage("system", t("chat.photo-upload-failed", { error: upData.error }));
          }
          pendingWrite = null;
          await advanceQueue();
          return;
        }
        const confirmedFilename = upData.filename;
        const targetFile = pendingWrite.file || "people.md";
        const targetSection = pendingWrite.sectionName || pendingWrite.personName;
        let fileHash = null;
        try {
          const hr = await api(`/getMemoryFile?filename=${encodeURIComponent(targetFile)}`, "GET");
          if (hr.ok) fileHash = await _sha256Hex(await hr.text());
        } catch {}
        const mdRes = await api("/patchMemoryFile", "POST", {
          filename: targetFile,
          section: targetSection,
          ops: [{ op: "append-lines", subsection: "Photos", lines: [`– Photo: ${confirmedFilename}`] }],
          ...(fileHash ? { previousHash: fileHash } : {}),
        });
        const mdData = await mdRes.json();
        if (!mdData.ok) {
          appendMessage("system", t("chat.photo-saved-partial", { name: targetSection, error: mdData.error, filename: confirmedFilename }));
        } else {
          const confirmEl = appendMessage("system", t("chat.photo-added", { name: targetSection }) + " ");
          const confirmLink = document.createElement("a");
          confirmLink.textContent = t("everyday.view-record");
          confirmLink.href = "#";
          confirmLink.style.cssText = "color:var(--accent);text-decoration:underline;cursor:pointer;";
          confirmLink.addEventListener("click", async e => {
            e.preventDefault();
            try {
              const r = await api(`/getMemoryFile?filename=${encodeURIComponent(targetFile)}&section=${encodeURIComponent(targetSection)}`, "GET");
              if (r.ok) showEditModal(targetSection, targetFile, await r.text());
              else showToast(t("everyday.open-record-failed"));
            } catch { showToast(t("everyday.open-record-failed")); }
          });
          confirmEl.appendChild(confirmLink);
          addRecordPhoto(targetFile, targetSection, confirmedFilename);
          // Strip image block from message history — saves tokens on every subsequent turn
          for (let i = messages.length - 1; i >= 0; i--) {
            const msg = messages[i];
            if (msg.role === "user" && Array.isArray(msg.content)) {
              if (msg.content.some(b => b.type === "image")) {
                msg.content = msg.content.filter(b => b.type !== "image");
                if (msg.content.length === 1 && msg.content[0].type === "text") {
                  messages[i] = { role: "user", content: msg.content[0].text };
                }
                break;
              }
            }
          }
          attachmentsInHistory = attachmentsInHistory.filter(a => a.type !== "image");
          updateContextAttachBar();
        }
      } catch (err) {
        appendMessage("system", t("chat.photo-save-failed", { error: err.message }));
      }
      pendingWrite = null;
      await advanceQueue();
      return;
    }
    if (pendingWrite.action !== "insertSection" && pendingWrite.action !== "patchMemoryFile") {
      appendMessage("system", t("everyday.unknown-write-action", { action: pendingWrite.action || "(none)" }));
      pendingWrite = null;
      return;
    }
    if (pendingWrite.action === "insertSection") {
      res = await api("/insertSection", "POST", {
        filename: pendingWrite.filename,
        section: pendingWrite.section,
        ifExists: pendingWrite.ifExists || "error",
        ...(capturedHash ? { previousHash: capturedHash } : {}),
      });
    } else if (pendingWrite.action === "patchMemoryFile") {
      res = await api("/patchMemoryFile", "POST", {
        filename: pendingWrite.filename,
        section: pendingWrite.section,
        ops: pendingWrite.ops,
        ...(capturedHash ? { previousHash: capturedHash } : {}),
      });
    }
    const data = await res.json();
    if (!data.ok) {
      if (data.error === "exists_closed") {
        const e = new Error("exists_closed");
        e.existsClosedSection = data.existingSection || "";
        e.existsClosedFile = pendingWrite.filename;
        throw e;
      }
      throw new Error(data.error || "Write failed");
    }

    const opWarnStr = data.opWarnings?.length
      ? t("everyday.op-warnings", { list: data.opWarnings.join("; ") })
      : "";

    // Read-back verification — confirm the data is actually in KV
    let confirmMsg = t("everyday.saved-plain");
    try {
      const verRes = await api(`/getMemoryFile?filename=${encodeURIComponent(pendingWrite.filename)}`, "GET", null);
      if (verRes.ok) {
        const verText = await verRes.text();
        const heading = savedSection ? `## ${savedSection}` : null;
        // A save that joined an existing record keeps that record's own spelling.
        const verified = !heading || verText.includes(heading)
          || (data.merged && parseNotes(savedFile, verText).some((n) => titleKey(n.title) === titleKey(savedSection)));
        confirmMsg = data.reopened
          ? t("everyday.reopened-updated", { file: pendingWrite.filename, warn: opWarnStr, summary: savedSummary })
          : verified
            ? t("everyday.saved-confirmed", { file: pendingWrite.filename, warn: opWarnStr, summary: savedSummary })
            : t("everyday.saved-not-visible", { file: pendingWrite.filename });
      } else {
        confirmMsg = t("everyday.saved-unverified", { file: pendingWrite.filename });
      }
    } catch {
      confirmMsg = t("everyday.saved-no-readback");
    }

    const confirmEl = appendMessage("assistant", confirmMsg);
    if (savedSection) appendSourcesFooter(confirmEl, "", "", [{ file: savedFile, section: savedSection }], false);
    dismissWelcomeCard();
    // Do not push save confirmations to messages — Claude reloads KV fresh on every
    // /chat request, so the history assertion is redundant and can become stale or
    // misleading if verification fails or if a subsequent write changes the same field.
    if (convMode) await speakText(t("everyday.saved-verified"));
  } catch (err) {
    if (err.message === "exists_closed" && err.existsClosedSection) {
      const sectionTitle = err.existsClosedSection.replace(/^#+\s*(?:👤\s*)?/, "").trim();
      const file = err.existsClosedFile;
      const msgEl = appendMessage("assistant",
        t("everyday.closed-loop-exists", { title: sectionTitle }));
      const btn = document.createElement("button");
      btn.className = "source-btn";
      btn.style.marginTop = "8px";
      btn.textContent = t("everyday.open-loop");
      btn.addEventListener("click", async () => {
        try {
          const r = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}&section=${encodeURIComponent(sectionTitle)}`, "GET");
          if (!r.ok) { showToast(t("brief.toast-load-failed")); return; }
          const content = await r.text();
          showEditModal(sectionTitle, file, content, null);
        } catch { showToast(t("brief.toast-open-failed")); }
      });
      msgEl.appendChild(btn);
    } else {
      const isNotFound = err.message && err.message.toLowerCase().includes("section not found");
      const notFoundName = isNotFound ? err.message.replace(/section not found:?\s*/i, "").trim() : null;
      const msg = isNotFound
        ? t("everyday.couldnt-save-create", { error: errorText(err), name: notFoundName || t("everyday.this-person") })
        : t("everyday.couldnt-save", { error: errorText(err) });
      appendMessage("assistant", msg);
      showToast(errorText(err));
    }
  }
  pendingWrite = null;
  await advanceQueue();
});

previewReject.addEventListener("click", () => {
  const wasInsert = pendingWrite && pendingWrite.action === "insertSection";
  const hadMore = writeQueue.length > 0;
  previewOverlay.classList.add("hidden");
  convOverlay.classList.remove("conv-overlay--minimized");
  pendingWrite = null;
  writeQueue = [];
  writeQueueTotal = 0;
  appendMessage("system", hadMore ? t("everyday.cancelled-more") : t("everyday.cancelled-nothing"));
  if (wasInsert) messages.push({ role: "user", content: "The record was not saved. If I ask you to re-propose it, start fresh with insertSection — do not patch." });
  messagesEl.scrollTop = messagesEl.scrollHeight;
  if (convMode) resumeConvListening();
});

previewOverlay.addEventListener("click", e => {
  if (false && e.target === previewOverlay) { // disabled: outside-tap cancel was too easy to trigger accidentally
    const hadMore = writeQueue.length > 0;
    previewOverlay.classList.add("hidden");
    convOverlay.classList.remove("conv-overlay--minimized");
    pendingWrite = null;
    writeQueue = [];
    writeQueueTotal = 0;
    appendMessage("system", hadMore ? t("everyday.cancelled-more") : t("everyday.cancelled-nothing"));
    messagesEl.scrollTop = messagesEl.scrollHeight;
    if (convMode) resumeConvListening();
  }
});

// ---- Chat Mode Voice (mic button) ----

// ---- Model toggle ----
function updateModelBtn() {
  modelBtn.textContent = t(modelPref === "sonnet" ? "model.thorough" : "model.quick");
  modelBtn.className = `model-btn ${modelPref === "sonnet" ? "sonnet" : "haiku"}`;
  modelBtn.title = modelPref === "sonnet"
    ? t("tooltip.model-sonnet")
    : t("tooltip.model-haiku");
}
modelBtn.addEventListener("click", () => {
  modelPref = modelPref === "haiku" ? "sonnet" : "haiku";
  localStorage.setItem("whoszoo_model", modelPref);
  updateModelBtn();
  showToast(t(modelPref === "sonnet" ? "toast.model-sonnet" : "toast.model-haiku"));
});
updateModelBtn();

// ---- Voice toggle ----
function updateVoiceBtn() {
  const labels = { asteria: "Asteria", orion: "Orion", brittney: "Brittney", callum: "Callum" };
  voiceBtn.textContent = "🎙 " + (labels[voicePref] || "Asteria");
}
voiceBtn.addEventListener("click", () => {
  const idx = VOICES.indexOf(voicePref);
  voicePref = VOICES[(idx + 1) % VOICES.length];
  localStorage.setItem("whoszoo_voice", voicePref);
  updateVoiceBtn();
  showToast(t("toast.voice-switched", { name: voicePref.charAt(0).toUpperCase() + voicePref.slice(1) }));
});
updateVoiceBtn();

// ---- Archive toggle (three-state: 0=off, 1=archive, 2=archive+deep) ----
function updateArchiveBtn() {
  const label = archiveMode === 1 ? t("archive.label.on") : t("archive.label.off");
  const cls   = archiveMode === 1 ? "archive-btn active" : "archive-btn";
  const tip   = archiveMode === 1 ? t("archive.tip.on") : t("archive.tip.off");
  archiveBtn.textContent = label;
  archiveBtn.className   = cls;
  archiveBtn.title       = tip;
  if (convArchiveBtn) {
    convArchiveBtn.textContent = label;
    convArchiveBtn.className   = cls;
    convArchiveBtn.title       = tip;
  }
}
function _toggleArchive() {
  archiveMode = archiveMode === 1 ? 0 : 1;
  localStorage.setItem("whoszoo_archive", String(archiveMode));
  updateArchiveBtn();
  updateMemoryBadge(_workingBytes);
  showToast(t(archiveMode === 1 ? "toast.archive-on" : "toast.archive-off"));
}
archiveBtn.addEventListener("click", _toggleArchive);
if (convArchiveBtn) convArchiveBtn.addEventListener("click", _toggleArchive);
// Voice mode: hand the conversation off before Token Saver clears it on exit.
// Touches no mic/recogniser state, so listening carries on.
if (convTransferBtn) convTransferBtn.addEventListener("click", () => { sendTransfer({ quiet: true }); });
updateArchiveBtn();

// ---- Audit ----
async function runAuditQuick(scope) {
  appendMessage("system", t("tidy.audit-running-quick", { scope }));
  try {
    const res = await api("/audit", "POST", { scope });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Audit failed");
    renderAuditFindings(data, "quick");
  } catch (err) {
    appendMessage("assistant", t("tidy.audit-failed", { error: errorText(err) }));
  }
}

async function runAuditDeepWithConfirmation(scope) {
  let estimate;
  try {
    const res = await api("/auditEstimateCost", "POST", { scope });
    estimate = await res.json();
    if (!estimate.ok) throw new Error(estimate.error || "Cost estimate failed");
  } catch (err) {
    appendMessage("assistant", t("tidy.audit-estimate-failed", { error: errorText(err) }));
    return;
  }

  const fmt = n => "$" + n.toFixed(n >= 0.01 ? 2 : 4);
  const lines = [
    t("tidy.audit-deep-confirm", { scope, records: estimate.recordCount, files: estimate.fileCount, cost: fmt(estimate.estimate), cap: fmt(estimate.ceiling) }),
  ];
  if (estimate.warnLargeAudit) {
    lines.push("");
    lines.push(t("tidy.audit-large"));
  }
  const msgEl = appendMessage("system", lines.join("\n"));

  const btnRow = document.createElement("div");
  btnRow.className = "delete-results-list";
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "btn-ghost";
  cancelBtn.textContent = t("modal.btn-cancel");
  cancelBtn.addEventListener("click", () => {
    btnRow.remove();
    appendMessage("system", t("tidy.audit-deep-cancelled"));
  });
  const runBtn = document.createElement("button");
  runBtn.className = "btn-archive-confirm";
  runBtn.textContent = t("tidy.audit-run-deep");
  runBtn.addEventListener("click", async () => {
    btnRow.remove();
    appendMessage("system", t("tidy.audit-running-deep", { scope }));
    try {
      const res = await api("/auditDeep", "POST", { scope });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Deep scan failed");
      renderAuditFindings(data, "deep");
    } catch (err) {
      appendMessage("assistant", t("tidy.audit-deep-failed", { error: errorText(err) }));
    }
  });
  btnRow.appendChild(cancelBtn);
  btnRow.appendChild(runBtn);
  msgEl.appendChild(btnRow);
}

async function runAuditIgnored() {
  let data;
  try {
    const res = await api("/auditIgnored", "GET");
    data = await res.json();
    if (!data.ok) throw new Error(data.error || "Could not load ignored list");
  } catch (err) {
    appendMessage("assistant", t("tidy.ignored-load-failed", { error: errorText(err) }));
    return;
  }
  const total = data.ignored.length;
  const msgEl = appendMessage("system", t(total === 1 ? "tidy.ignored-count-one" : "tidy.ignored-count-many", { title: t("tidy.audit-ignored-title"), n: total }) + (data.prunedCount ? t("tidy.auto-pruned", { n: data.prunedCount }) : ""));

  if (total === 0) {
    appendMessage("system", t("tidy.audit-ignored-empty"));
    return;
  }

  const container = document.createElement("div");
  container.className = "audit-ignored-list";
  msgEl.appendChild(container);

  // Group by category, then render each entry with Un-ignore button
  const byCat = {};
  for (const e of data.ignored) (byCat[e.category] = byCat[e.category] || []).push(e);
  for (const cat of (data.categories || [])) {
    const items = byCat[cat.id] || [];
    if (items.length === 0) continue;
    const head = document.createElement("div");
    head.className = "audit-ignored-cat";
    head.textContent = `${cat.icon} ${auditCatLabel(cat)} (${items.length})`;
    container.appendChild(head);
    for (const entry of items) {
      const row = document.createElement("div");
      row.className = "audit-ignored-row";
      const label = document.createElement("span");
      label.className = "audit-ignored-label";
      label.textContent = _humanizeIgnoredSignature(entry);
      row.appendChild(label);
      const aged = document.createElement("span");
      aged.className = "audit-ignored-age";
      aged.textContent = t("chat.audit-ignored-time", { time: _relativeTimeFrom(entry.addedAt) });
      row.appendChild(aged);
      const btn = document.createElement("button");
      btn.className = "btn-archive-confirm";
      btn.textContent = t("tidy.unignore");
      btn.addEventListener("click", async () => {
        try {
          await api("/auditUnignore", "POST", { signature: entry.signature });
          row.classList.add("audit-ignored-removed");
          btn.disabled = true; btn.textContent = t("tidy.removed");
        } catch (e) { appendMessage("assistant", t("tidy.unignore-failed", { error: errorText(e) })); }
      });
      row.appendChild(btn);
      container.appendChild(row);
    }
  }

  // Manual prune button
  const footer = document.createElement("div");
  footer.className = "audit-footer";
  const pruneBtn = document.createElement("button");
  pruneBtn.className = "btn-ghost";
  pruneBtn.textContent = t("tidy.prune-ghosts");
  pruneBtn.addEventListener("click", async () => {
    try {
      const res = await api("/auditPrune", "POST", {});
      const d = await res.json();
      appendMessage("system", t("tidy.pruned-kept", { n: d.pruned, kept: d.kept }));
    } catch (e) { appendMessage("assistant", t("tidy.prune-failed", { error: errorText(e) })); }
  });
  footer.appendChild(pruneBtn);
  container.appendChild(footer);
}

function _humanizeIgnoredSignature(entry) {
  if (entry.category === "near-duplicates" || entry.category === "name-mismatches") {
    const m = entry.signature.match(/^[a-z-]+:(.+)\|(.+)$/);
    if (m) return `${m[1]} / ${m[2]}`;
  }
  // file:section[:extra]
  const parts = entry.signature.split(":");
  if (parts.length >= 2) return `${parts[0]} → ${parts[1]}`;
  return entry.signature;
}

// Shared inline-chat renderer for /archive-ignored and /deep-ignored.
// Same look-and-feel as /audit ignored: grouped rows, per-row Un-ignore,
// Prune ghosts footer button. Old "clear" / "clear file" subcommands are
// retired in favor of this per-row + manual prune approach.
async function runReviewIgnoredList({ title, listEndpoint, undismissEndpoint, pruneEndpoint, emptyHint }) {
  let dismissed;
  try {
    const res = await api(listEndpoint, "GET");
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Could not load ignored list");
    dismissed = data.dismissed || {};
  } catch (err) {
    appendMessage("assistant", t("tidy.ignored-load-failed", { error: errorText(err) }));
    return;
  }
  const entries = Object.entries(dismissed).filter(([, v]) => Array.isArray(v) && v.length > 0);
  const total = entries.reduce((sum, [, v]) => sum + v.length, 0);
  const msgEl = appendMessage("system", t(total === 1 ? "tidy.ignored-count-one" : "tidy.ignored-count-many", { title, n: total }));

  if (total === 0) {
    appendMessage("system", emptyHint);
    return;
  }

  const container = document.createElement("div");
  container.className = "audit-ignored-list";
  msgEl.appendChild(container);

  for (const [file, sections] of entries) {
    const head = document.createElement("div");
    head.className = "audit-ignored-cat";
    head.textContent = `${file.replace(".md", "").toUpperCase()} (${sections.length})`;
    container.appendChild(head);
    for (const section of sections) {
      const row = document.createElement("div");
      row.className = "audit-ignored-row";
      const label = document.createElement("span");
      label.className = "audit-ignored-label";
      label.textContent = section;
      row.appendChild(label);
      const spacer = document.createElement("span");
      spacer.className = "audit-ignored-age";
      row.appendChild(spacer);
      const btn = document.createElement("button");
      btn.className = "btn-archive-confirm";
      btn.textContent = t("tidy.unignore");
      btn.addEventListener("click", async () => {
        try {
          await api(undismissEndpoint, "POST", { file, section });
          row.classList.add("audit-ignored-removed");
          btn.disabled = true; btn.textContent = t("tidy.removed");
        } catch (e) { appendMessage("assistant", t("tidy.unignore-failed", { error: errorText(e) })); }
      });
      row.appendChild(btn);
      container.appendChild(row);
    }
  }

  // Manual prune ghosts button — same UX as /audit ignored.
  const footer = document.createElement("div");
  footer.className = "audit-footer";
  const pruneBtn = document.createElement("button");
  pruneBtn.className = "btn-ghost";
  pruneBtn.textContent = t("tidy.prune-ghosts");
  pruneBtn.addEventListener("click", async () => {
    try {
      const res = await api(pruneEndpoint, "POST", {});
      const d = await res.json();
      appendMessage("system", t("tidy.pruned", { n: d.pruned || 0 }));
    } catch (e) { appendMessage("assistant", t("tidy.prune-failed", { error: errorText(e) })); }
  });
  footer.appendChild(pruneBtn);
  container.appendChild(footer);
}

function renderAuditFindings(data, mode) {
  const total = data.findings.length;
  const lastAuditLine = data.lastAudit
    ? t("tidy.audit-last", { time: _relativeTimeFrom(data.lastAudit.at) })
    : t("tidy.audit-first");
  const headerKey = (mode === "deep" ? "tidy.audit-header-deep-" : "tidy.audit-header-quick-") + (total === 1 ? "one" : "many");
  const headerText = t(headerKey, { n: total, scope: data.scope });

  const msgEl = appendMessage("system", `${headerText}\n${lastAuditLine}`);
  const container = document.createElement("div");
  container.className = "audit-results";
  msgEl.appendChild(container);

  // Group by category in AUDIT_CATEGORIES order (worker returns the canonical list)
  const byCat = {};
  for (const f of data.findings) {
    (byCat[f.category] = byCat[f.category] || []).push(f);
  }

  for (const cat of (data.categories || [])) {
    const items = byCat[cat.id] || [];
    const skipped = (data.skipped || []).includes(cat.id);
    const group = document.createElement("div");
    group.className = "audit-cat";
    if (items.length === 0 && !skipped) group.classList.add("audit-cat-empty");

    const head = document.createElement("button");
    head.className = "audit-cat-head";
    head.type = "button";
    const chev = document.createElement("span");
    chev.className = "audit-cat-chev";
    chev.textContent = (items.length > 0) ? "▼" : "▶";
    head.appendChild(chev);
    const labelText = skipped
      ? t("tidy.audit-skipped", { icon: cat.icon, label: auditCatLabel(cat) })
      : `${cat.icon} ${auditCatLabel(cat)} (${items.length})`;
    const label = document.createElement("span");
    label.textContent = " " + labelText;
    head.appendChild(label);
    group.appendChild(head);

    const body = document.createElement("div");
    body.className = "audit-cat-body";
    if (items.length === 0) body.style.display = "none";
    for (const f of items) body.appendChild(_renderAuditCard(f));
    group.appendChild(body);

    head.addEventListener("click", () => {
      const open = body.style.display !== "none";
      body.style.display = open ? "none" : "";
      chev.textContent = open ? "▶" : "▼";
    });
    container.appendChild(group);
  }

  // Footer: offer Deep scan upgrade if we just ran Quick
  if (mode === "quick") {
    const footer = document.createElement("div");
    footer.className = "audit-footer";
    const btn = document.createElement("button");
    btn.className = "btn-archive-confirm";
    btn.textContent = t("tidy.audit-run-deep-estimate");
    btn.addEventListener("click", () => runAuditDeepWithConfirmation(data.scope));
    footer.appendChild(btn);
    container.appendChild(footer);
  }
}

function _renderAuditCard(f) {
  const card = document.createElement("div");
  card.className = "audit-card";
  const headLine = document.createElement("div");
  headLine.className = "audit-card-head";
  if (f.category === "near-duplicates" || f.category === "name-mismatches") {
    // Prefer matchedNames when present (deterministic name-mismatches detector
    // exposes the actual typo'd token; falls back to section headers otherwise).
    const labels = (Array.isArray(f.matchedNames) && f.matchedNames.length === 2) ? f.matchedNames : f.pair;
    const a = labels?.[0] || "?", b = labels?.[1] || "?";
    headLine.textContent = `${a} ⟷ ${b}`;
  } else if (f.category === "duplicate-headers") {
    const copy = (f.copyNumber && f.totalCopies) ? t("tidy.audit-copy", { i: f.copyNumber, n: f.totalCopies }) : "";
    const loc = f.lineNumber ? t("tidy.audit-line", { n: f.lineNumber }) : "";
    headLine.textContent = `${f.file} → ${f.section || ""}${loc}${copy}`;
  } else if (f.category === "format-violations") {
    headLine.textContent = t("tidy.audit-heading", { file: f.file, section: f.section || "" });
  } else {
    const loc = f.lineNumber ? t("tidy.audit-line", { n: f.lineNumber }) : "";
    headLine.textContent = `${f.file} → ${f.section || ""}${loc}`;
  }
  card.appendChild(headLine);

  const detail = document.createElement("div");
  detail.className = "audit-card-detail";
  if (f.snippet)   detail.textContent = `"${f.snippet}"`;
  else if (f.expected) detail.textContent = t("tidy.audit-expected", { value: f.expected });
  else if (f.kind === "header-vs-created") detail.textContent = t("tidy.audit-header-vs-created", { header: f.headerDate, created: f.createdDate });
  else if (f.kind === "stale-due") detail.textContent = t("tidy.audit-stale-due", { due: f.dueDate });
  else if (f.category === "duplicate-headers") detail.textContent = t("tidy.audit-dup-detail");
  else if (f.reason) detail.textContent = f.reason;
  if (detail.textContent) card.appendChild(detail);

  const row = document.createElement("div");
  row.className = "audit-card-actions";

  // For pair-based findings (near-duplicates, name-mismatches) emit ONE Open
  // button per record so the user can jump to either side of the pair.
  const isPair = (f.category === "near-duplicates" || f.category === "name-mismatches");
  const openButtons = [];
  if (isPair && Array.isArray(f.pair) && Array.isArray(f.files)) {
    const truncate = s => (s && s.length > 38) ? s.slice(0, 36) + "…" : (s || "?");
    for (let i = 0; i < f.pair.length; i++) {
      const btn = document.createElement("button");
      btn.textContent = t("tidy.audit-open-name", { name: truncate(f.pair[i]) });
      // Teal outline — navigation/primary action of the audit card.
      // Paired against the ghost-gray Ignore for clear visual hierarchy.
      btn.className = "archive-view-btn";
      btn.title = `${f.files[i]} → ${f.pair[i]}`;
      btn.addEventListener("click", () => {
        if (typeof runEditSection === "function") runEditSection(f.files[i], f.pair[i], null, null);
      });
      row.appendChild(btn);
      openButtons.push(btn);
    }
  } else if (f.category === "photo-issues" && f.deletePhotoFilename) {
    // Orphaned R2 object — show Delete button instead of Open
    const delBtn = document.createElement("button");
    delBtn.textContent = t("audit.btn-delete-r2");
    delBtn.className = "archive-view-btn";
    delBtn.addEventListener("click", async () => {
      delBtn.disabled = true;
      delBtn.textContent = t("tidy.deleting");
      try {
        const r = await api("/deletePhoto", "POST", { filename: f.deletePhotoFilename });
        const d = await r.json();
        if (d.ok) {
          card.classList.add("audit-card-ignored");
          delBtn.textContent = t("tidy.deleted");
        } else {
          delBtn.textContent = t("audit.btn-delete-r2");
          delBtn.disabled = false;
          showToast(t("everyday.delete-failed", { error: d.error || "unknown" }));
        }
      } catch (err) {
        delBtn.textContent = t("audit.btn-delete-r2");
        delBtn.disabled = false;
        showToast(t("everyday.delete-failed", { error: errorText(err) }));
      }
    });
    row.appendChild(delBtn);
    openButtons.push(delBtn);
  } else {
    const openBtn = document.createElement("button");
    openBtn.textContent = f.category === "photo-issues" ? t("audit.btn-open-record") : t("tidy.audit-open");
    openBtn.className = "archive-view-btn";
    openBtn.addEventListener("click", () => _openAuditTarget(f));
    row.appendChild(openBtn);
    openButtons.push(openBtn);
  }

  const ignoreBtn = document.createElement("button");
  ignoreBtn.textContent = t("tidy.audit-ignore");
  ignoreBtn.className = "btn-ghost";
  ignoreBtn.title = t("tooltip.audit-ignore");
  ignoreBtn.addEventListener("click", async () => {
    try {
      await api("/auditIgnore", "POST", { signature: f.signature, category: f.category });
      card.classList.add("audit-card-ignored");
      openButtons.forEach(b => b.disabled = true);
      ignoreBtn.disabled = true;
      ignoreBtn.textContent = t("tidy.audit-ignored");
    } catch (e) {
      appendMessage("assistant", t("tidy.audit-ignore-failed", { error: errorText(e) }));
    }
  });
  row.appendChild(ignoreBtn);
  card.appendChild(row);
  return card;
}

function _openAuditTarget(f) {
  // For pair-based categories, open record A; if user wants B they can re-open from list.
  const file = f.file || (f.files && f.files[0]);
  const section = f.section || (f.pair && f.pair[0]);
  // duplicate-headers carries a per-occurrence index so the worker can disambiguate
  // between two records with the same header. Other categories don't need it.
  const occurrenceIndex = (typeof f.occurrenceIndex === "number") ? f.occurrenceIndex : null;
  if (!file || !section) {
    appendMessage("system", t("tidy.audit-cannot-open"));
    return;
  }
  if (typeof runEditSection === "function") runEditSection(file, section, null, occurrenceIndex);
  else appendMessage("system", t("tidy.audit-open-manually", { file, section }));
}

// Audit category names come from the worker in English; show the app's own
// translation when it has one, so a new category still shows its English name.
function auditCatLabel(cat) {
  const key = `tidy.cat.${cat.id}`;
  return LOCALES.en[key] ? t(key) : cat.label;
}

function _relativeTimeFrom(ts) {
  const ms = Date.now() - ts;
  const days = Math.floor(ms / 86400000);
  if (days >= 1) return days === 1 ? t("time.days-ago-one") : t("time.days-ago-many", { n: days });
  const hrs = Math.floor(ms / 3600000);
  if (hrs >= 1) return hrs === 1 ? t("time.hours-ago-one") : t("time.hours-ago-many", { n: hrs });
  const mins = Math.floor(ms / 60000);
  if (mins >= 1) return mins === 1 ? t("time.minutes-ago-one") : t("time.minutes-ago-many", { n: mins });
  return t("time.just-now");
}

// ---- Archive Review ----
// The three reviews cost money and take a while. A second tap or command while
// one is still working must not run, and charge for, the same review again.
const _reviewsRunning = new Set();
async function startReview(name, message, run) {
  if (_reviewsRunning.has(name)) { appendMessage("system", t("tidy.review-running")); return; }
  _reviewsRunning.add(name);
  appendMessage("system", message);
  try { await run(); } finally { _reviewsRunning.delete(name); }
}

async function runArchiveReview(targetFile, deep = false, context = null) {
  try {
    const payload = {};
    if (targetFile) payload.file = targetFile;
    if (deep) payload.deep = true;
    if (context) payload.context = context;
    const res = await api("/analyzeArchive", "POST", payload);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Analysis failed");
    if (!data.candidates || data.candidates.length === 0) {
      appendMessage("system", t("tidy.no-archive-candidates"));
      return;
    }
    showArchiveModal(data.candidates);
  } catch (err) {
    appendMessage("assistant", t("tidy.archive-review-failed", { error: errorText(err) }));
  }
}

function showArchiveModal(candidates) {
  const byFile = {};
  for (const c of candidates) {
    if (!byFile[c.file]) byFile[c.file] = [];
    byFile[c.file].push(c);
  }
  const total = candidates.length;
  archiveModalBody.innerHTML = `<p class="archive-modal-count">${escapeHtml(t(total === 1 ? "tidy.candidates-found-one" : "tidy.candidates-found-many", { n: total }))}</p>`;
  for (const [file, items] of Object.entries(byFile)) {
    const group = document.createElement("div");
    group.className = "archive-group";
    const hdr = document.createElement("div");
    hdr.className = "archive-group-header";
    const selectAll = document.createElement("input");
    selectAll.type = "checkbox";
    const label = document.createElement("span");
    label.textContent = t("tidy.select-all", { file: file.replace(".md", "").toUpperCase(), n: items.length });
    hdr.appendChild(selectAll);
    hdr.appendChild(label);
    group.appendChild(hdr);
    for (const item of items) {
      const row = document.createElement("div");
      row.className = "archive-item";
      const itemLabel = document.createElement("label");
      itemLabel.className = "archive-item-label";
      const chk = document.createElement("input");
      chk.type = "checkbox";
      chk.dataset.file = item.file;
      chk.dataset.section = item.sectionTitle;
      chk.className = "archive-chk";
      const txt = document.createElement("span");
      txt.innerHTML = `<strong>${escapeHtml(item.sectionTitle)}</strong><span class="archive-reason">${escapeHtml(item.reason)}</span>`;
      itemLabel.appendChild(chk);
      itemLabel.appendChild(txt);
      const viewBtn = document.createElement("button");
      viewBtn.className = "archive-view-btn";
      viewBtn.textContent = t("tidy.view");
      const previewArea = document.createElement("div");
      previewArea.className = "archive-preview-area";
      const previewPre = document.createElement("pre");
      previewPre.className = "archive-preview-text";
      previewPre.textContent = t("tidy.loading");
      previewArea.appendChild(previewPre);
      viewBtn.addEventListener("click", async () => {
        const isOpen = previewArea.classList.contains("open");
        if (isOpen) {
          previewArea.classList.remove("open");
          viewBtn.textContent = t("tidy.view");
          return;
        }
        if (!previewArea.dataset.loaded) {
          viewBtn.textContent = "...";
          viewBtn.disabled = true;
          try {
            const res = await api(`/getMemoryFile?filename=${encodeURIComponent(item.file)}&section=${encodeURIComponent(item.sectionTitle)}`, "GET");
            previewPre.textContent = res.ok ? await res.text() : t("everyday.load-failed");
          } catch {
            previewPre.textContent = t("everyday.load-failed");
          }
          previewArea.dataset.loaded = "1";
          viewBtn.disabled = false;
        }
        previewArea.classList.add("open");
        viewBtn.textContent = t("tidy.hide");
      });

      const skipBtn = document.createElement("button");
      skipBtn.className = "archive-skip-btn";
      skipBtn.textContent = t("tidy.skip");
      skipBtn.title = t("tooltip.skip-suggest");
      skipBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        await api("/archiveDismiss", "POST", { sections: [{ file: item.file, sectionTitle: item.sectionTitle }] });
        row.remove();
        previewArea.remove();
        updateArchiveConfirmBtn();
        const remaining = group.querySelectorAll(".archive-item").length;
        if (remaining === 0) group.remove();
        const totalRemaining = archiveModalBody.querySelectorAll(".archive-item").length;
        const countEl = archiveModalBody.querySelector(".archive-modal-count");
        if (countEl) countEl.textContent = t(totalRemaining === 1 ? "tidy.candidates-left-one" : "tidy.candidates-left-many", { n: totalRemaining });
      });
      row.appendChild(itemLabel);
      row.appendChild(viewBtn);
      row.appendChild(skipBtn);
      group.appendChild(row);
      group.appendChild(previewArea);
      chk.addEventListener("change", updateArchiveConfirmBtn);
    }
    selectAll.addEventListener("change", () => {
      group.querySelectorAll(".archive-chk").forEach(c => { c.checked = selectAll.checked; });
      updateArchiveConfirmBtn();
    });
    archiveModalBody.appendChild(group);
  }
  updateArchiveConfirmBtn();
  archiveModal.classList.remove("hidden");
}

function updateArchiveConfirmBtn() {
  const count = archiveModalBody.querySelectorAll(".archive-chk:checked").length;
  archiveConfirm.textContent = t("modal.btn-archive-confirm", { n: count });
  archiveConfirm.disabled = count === 0;
}

archiveClose.addEventListener("click", () => archiveModal.classList.add("hidden"));
archiveCancel.addEventListener("click", () => archiveModal.classList.add("hidden"));
archiveConfirm.addEventListener("click", async () => {
  const checked = archiveModalBody.querySelectorAll(".archive-chk:checked");
  const moves = Array.from(checked).map(c => ({ sourceFile: c.dataset.file, sectionTitle: c.dataset.section }));
  archiveModal.classList.add("hidden");
  appendMessage("system", t(moves.length === 1 ? "tidy.archiving-one" : "tidy.archiving-many", { n: moves.length }));
  try {
    const res = await api("/moveToArchive", "POST", { moves });
    const data = await res.json();
    const succeeded = data.results.filter(r => r.ok).map(r => r.sectionTitle);
    const failed = data.results.filter(r => !r.ok).map(r => `${r.sectionTitle} (${r.error})`);
    let msg = t("tidy.archived-list", { list: succeeded.join(", ") });
    if (failed.length) msg += "\n" + t("tidy.failed-list", { list: failed.join(", ") });
    appendMessage("system", msg);
  } catch (err) {
    appendMessage("assistant", t("tidy.archive-failed", { error: errorText(err) }));
  }
});

// ---- Deep Archive Review ----
async function runDeepReview(fileArg = null, context = null) {
  try {
    const payload = {};
    if (fileArg) payload.file = fileArg;
    if (context) payload.context = context;
    const res = await api("/analyzeDeep", "POST", payload);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Analysis failed");
    if (!data.candidates || data.candidates.length === 0) {
      appendMessage("system", t("tidy.no-cold-candidates"));
      return;
    }
    showDeepModal(data.candidates);
  } catch (err) {
    appendMessage("assistant", t("tidy.deep-review-failed", { error: errorText(err) }));
  }
}

function showDeepModal(candidates) {
  const byFile = {};
  for (const c of candidates) {
    if (!byFile[c.file]) byFile[c.file] = [];
    byFile[c.file].push(c);
  }
  const total = candidates.length;
  deepModalBody.innerHTML = `<p class="archive-modal-count">${escapeHtml(t(total === 1 ? "tidy.candidates-found-one" : "tidy.candidates-found-many", { n: total }))}</p>`;
  for (const [file, items] of Object.entries(byFile)) {
    const group = document.createElement("div");
    group.className = "archive-group";
    const hdr = document.createElement("div");
    hdr.className = "archive-group-header";
    const selectAll = document.createElement("input");
    selectAll.type = "checkbox";
    const label = document.createElement("span");
    label.textContent = t("tidy.select-all", { file: file.replace(".md", "").toUpperCase(), n: items.length });
    hdr.appendChild(selectAll);
    hdr.appendChild(label);
    group.appendChild(hdr);
    for (const item of items) {
      const row = document.createElement("div");
      row.className = "archive-item";
      const itemLabel = document.createElement("label");
      itemLabel.className = "archive-item-label";
      const chk = document.createElement("input");
      chk.type = "checkbox";
      chk.dataset.file = item.file;
      chk.dataset.section = item.sectionTitle;
      chk.className = "deep-chk";
      const txt = document.createElement("span");
      txt.innerHTML = `<strong>${escapeHtml(item.sectionTitle)}</strong><span class="archive-reason">${escapeHtml(item.reason)}</span>`;
      itemLabel.appendChild(chk);
      itemLabel.appendChild(txt);
      const viewBtn = document.createElement("button");
      viewBtn.className = "archive-view-btn";
      viewBtn.textContent = t("tidy.view");
      const previewArea = document.createElement("div");
      previewArea.className = "archive-preview-area";
      const previewPre = document.createElement("pre");
      previewPre.className = "archive-preview-text";
      previewPre.textContent = t("tidy.loading");
      previewArea.appendChild(previewPre);
      viewBtn.addEventListener("click", async () => {
        const isOpen = previewArea.classList.contains("open");
        if (isOpen) { previewArea.classList.remove("open"); viewBtn.textContent = t("tidy.view"); return; }
        if (!previewArea.dataset.loaded) {
          viewBtn.textContent = "...";
          viewBtn.disabled = true;
          try {
            const res = await api(`/getMemoryFile?filename=${encodeURIComponent(item.file)}&section=${encodeURIComponent(item.sectionTitle)}`, "GET");
            previewPre.textContent = res.ok ? await res.text() : t("everyday.load-failed");
          } catch { previewPre.textContent = t("everyday.load-failed"); }
          previewArea.dataset.loaded = "1";
          viewBtn.disabled = false;
        }
        previewArea.classList.add("open");
        viewBtn.textContent = t("tidy.hide");
      });
      const skipBtn = document.createElement("button");
      skipBtn.className = "archive-skip-btn";
      skipBtn.textContent = t("tidy.skip");
      skipBtn.title = t("tooltip.skip-suggest");
      skipBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        await api("/deepDismiss", "POST", { sections: [{ file: item.file, sectionTitle: item.sectionTitle }] });
        row.remove();
        previewArea.remove();
        updateDeepConfirmBtn();
        const remaining = group.querySelectorAll(".archive-item").length;
        if (remaining === 0) group.remove();
        const totalRemaining = deepModalBody.querySelectorAll(".archive-item").length;
        const countEl = deepModalBody.querySelector(".archive-modal-count");
        if (countEl) countEl.textContent = t(totalRemaining === 1 ? "tidy.candidates-left-one" : "tidy.candidates-left-many", { n: totalRemaining });
      });
      row.appendChild(itemLabel);
      row.appendChild(viewBtn);
      row.appendChild(skipBtn);
      group.appendChild(row);
      group.appendChild(previewArea);
      chk.addEventListener("change", updateDeepConfirmBtn);
    }
    selectAll.addEventListener("change", () => {
      group.querySelectorAll(".deep-chk").forEach(c => { c.checked = selectAll.checked; });
      updateDeepConfirmBtn();
    });
    deepModalBody.appendChild(group);
  }
  updateDeepConfirmBtn();
  deepModal.classList.remove("hidden");
}

function updateDeepConfirmBtn() {
  const count = deepModalBody.querySelectorAll(".deep-chk:checked").length;
  deepConfirm.textContent = t("modal.btn-deep-confirm", { n: count });
  deepConfirm.disabled = count === 0;
}

deepClose.addEventListener("click", () => deepModal.classList.add("hidden"));
deepCancel.addEventListener("click", () => deepModal.classList.add("hidden"));
deepConfirm.addEventListener("click", async () => {
  const checked = deepModalBody.querySelectorAll(".deep-chk:checked");
  const moves = Array.from(checked).map(c => ({ sourceFile: c.dataset.file, sectionTitle: c.dataset.section }));
  const deepCountBefore = parseInt(document.getElementById("deep-record-count")?.textContent || "0", 10) || 0;
  deepModal.classList.add("hidden");
  appendMessage("system", t(moves.length === 1 ? "tidy.moving-cold-one" : "tidy.moving-cold-many", { n: moves.length }));
  try {
    const res = await api("/moveToDeep", "POST", { moves });
    const data = await res.json();
    const succeeded = data.results.filter(r => r.ok).map(r => r.sectionTitle);
    const failed = data.results.filter(r => !r.ok);
    const tutorial = deepCountBefore === 0 ? (succeeded.length === 1 ? t("tidy.cold-tutorial-one") : t("tidy.cold-tutorial-many")) : "";
    let msg = succeeded.length
      ? t("tidy.moved-cold-list", { list: succeeded.join(", ") }) + tutorial
      : "";
    if (failed.length) {
      const hasVerifyFail = failed.some(r => r.error && r.error.includes("verified"));
      const failNames = failed.map(r => r.sectionTitle).join(", ");
      msg += "\n" + t("tidy.cold-move-hiccup", { names: failNames });
      if (!hasVerifyFail) msg += t("tidy.error-detail", { detail: failed.map(r => r.error).join(", ") });
    }
    appendMessage("system", msg.trim());
    if (succeeded.length) refreshDeepBadge();
  } catch (err) {
    appendMessage("assistant", t("tidy.cold-move-failed", { error: errorText(err) }));
  }
});

// ---- Compact Validation ----
// allowHeaderChange: true for manual Edit Record (user can rename the section);
// false for Compact preview (AI-generated content must preserve the header).
function validateCompactEdit(compactedText, sectionTitle, beforeText, allowHeaderChange = false) {
  if (!compactedText.trim()) return t("tidy.val-empty");
  const firstLine = compactedText.trim().split("\n")[0];
  if (!/^##\s+\S/.test(firstLine)) return t("tidy.val-first-line", { title: sectionTitle });
  if (!allowHeaderChange) {
    const expectedNorm = titleKey(sectionTitle);
    const actualNorm = titleKey(firstLine.replace(/^##\s+/, ""));
    if (!actualNorm.includes(expectedNorm) && !expectedNorm.includes(actualNorm)) {
      return t("tidy.val-header-changed", { title: sectionTitle });
    }
  }
  if (beforeText && beforeText !== t("tidy.loading") && beforeText !== t("tidy.could-not-load-original") && !beforeText.startsWith(t("tidy.error", { error: "" }))) {
    if (compactedText.trim().length < beforeText.length * 0.08) {
      return t("tidy.val-too-short");
    }
  }
  return null;
}

// ---- Compact Review ----
async function runCompactReview(targetFile) {
  try {
    const payload = {};
    if (targetFile) payload.file = targetFile;
    const res = await api("/analyzeCompact", "POST", payload);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Analysis failed");
    if (!data.candidates || data.candidates.length === 0) {
      appendMessage("system", t("tidy.no-verbose"));
      return;
    }
    showCompactModal(data.candidates);
  } catch (err) {
    appendMessage("assistant", t("tidy.compact-review-failed", { error: errorText(err) }));
  }
}

// Compact staleness check uses SHA-256 (via _sha256Hex above) on both sides.
// Previously this was a custom 32-bit djb2 hash duplicated client + server —
// silent-failure trap if either side drifted to a different algorithm. Using
// SHA-256 ties the staleness check to a single shared primitive with full
// collision resistance.

function showCompactModal(candidates) {
  const byFile = {};
  for (const c of candidates) {
    if (!byFile[c.file]) byFile[c.file] = [];
    byFile[c.file].push(c);
  }
  const total = candidates.length;
  compactModalBody.innerHTML = `<p class="compact-modal-count">${escapeHtml(t(total === 1 ? "tidy.compact-count-one" : "tidy.compact-count-many", { n: total }))}</p>`;
  let previewsLoaded = 0;
  const tallyEl = document.createElement("p");
  tallyEl.className = "compact-preview-tally hidden";
  compactModalBody.appendChild(tallyEl);

  for (const [file, items] of Object.entries(byFile)) {
    const group = document.createElement("div");
    group.className = "compact-group";

    const hdr = document.createElement("div");
    hdr.className = "compact-group-header";
    const label = document.createElement("span");
    label.textContent = file.replace(".md", "").toUpperCase();
    hdr.appendChild(label);
    group.appendChild(hdr);

    for (const item of items) {
      const itemEl = document.createElement("div");
      itemEl.className = "compact-item";

      // ── Card header row ──
      const row = document.createElement("div");
      row.className = "compact-item-row";

      const itemLabel = document.createElement("label");
      itemLabel.className = "compact-item-label";
      const chk = document.createElement("input");
      chk.type = "checkbox";
      chk.className = "compact-chk";
      chk.dataset.file = item.file;
      chk.dataset.section = item.sectionTitle;
      chk.dataset.sectionHash = "";
      chk.disabled = true; // enabled only after Preview loaded
      const titleSpan = document.createElement("span");
      titleSpan.textContent = item.sectionTitle;
      itemLabel.appendChild(chk);
      itemLabel.appendChild(titleSpan);

      const badgeWrap = document.createElement("span");
      badgeWrap.className = "compact-badge-wrap";
      if (item.verbosityScore) {
        const scoreBadge = document.createElement("span");
        scoreBadge.className = "compact-score-badge";
        scoreBadge.textContent = `${item.verbosityScore}/10`;
        badgeWrap.appendChild(scoreBadge);
      }
      const savingsBadge = document.createElement("span");
      savingsBadge.className = "compact-savings-badge";
      if (item.tokenSavings) {
        savingsBadge.textContent = t("tidy.smaller", { n: item.tokenSavings });
        badgeWrap.appendChild(savingsBadge);
      }

      const previewBtn = document.createElement("button");
      previewBtn.className = "compact-edit-btn";
      previewBtn.textContent = t("tidy.load");

      const skipBtn = document.createElement("button");
      skipBtn.className = "compact-skip-btn";
      skipBtn.textContent = t("tidy.skip");

      row.appendChild(itemLabel);
      row.appendChild(badgeWrap);
      row.appendChild(previewBtn);
      row.appendChild(skipBtn);

      // ── Expandable preview panel ──
      const panel = document.createElement("div");
      panel.className = "compact-text-area";

      // Level chips
      const levelRow = document.createElement("div");
      levelRow.className = "compact-level-row";
      const levelLabel = document.createElement("span");
      levelLabel.className = "compact-level-label";
      levelLabel.textContent = t("tidy.compact-level");
      levelRow.appendChild(levelLabel);
      const levels = ["normal", "medium", "high"];
      const levelWarnings = {
        medium: t("tidy.level-warn-medium"),
        high: t("tidy.level-warn-high"),
      };
      let selectedLevel = "normal";
      const chips = {};
      levels.forEach(lv => {
        const chip = document.createElement("button");
        chip.className = "compact-level-chip" + (lv === "normal" ? " active" : "");
        chip.textContent = t(`tidy.level-${lv}`);
        chip.dataset.level = lv;
        chip.addEventListener("click", () => {
          selectedLevel = lv;
          levels.forEach(l => chips[l].classList.toggle("active", l === lv));
          warnEl.textContent = levelWarnings[lv] || "";
          warnEl.className = "compact-level-warn" + (lv === "medium" ? " warn-medium" : lv === "high" ? " warn-high" : "");
          fetchPreview();
        });
        chips[lv] = chip;
        levelRow.appendChild(chip);
      });

      const warnEl = document.createElement("div");
      warnEl.className = "compact-level-warn";

      // Before/After
      const beforeLabel = document.createElement("div");
      beforeLabel.className = "compact-section-label";
      beforeLabel.textContent = t("tidy.before");
      const beforePre = document.createElement("pre");
      beforePre.className = "compact-before-text";
      beforePre.textContent = "";

      const afterLabel = document.createElement("div");
      afterLabel.className = "compact-section-label compact-after-label";
      afterLabel.textContent = t("tidy.after");
      const ta = document.createElement("textarea");
      ta.rows = 4;
      ta.addEventListener("input", () => {
        ta.classList.remove("compact-ta-error");
        if (validationErr) validationErr.classList.remove("visible");
      });

      const validationErr = document.createElement("div");
      validationErr.className = "compact-validation-error";

      panel.appendChild(levelRow);
      panel.appendChild(warnEl);
      panel.appendChild(beforeLabel);
      panel.appendChild(beforePre);
      panel.appendChild(afterLabel);
      panel.appendChild(ta);
      panel.appendChild(validationErr);

      // Fetch preview from server at selected level
      const fetchPreview = async () => {
        previewBtn.textContent = panel.classList.contains("open") ? "▲ ..." : "...";
        previewBtn.disabled = true;
        chk.disabled = true;
        chk.checked = false;
        updateCompactConfirmBtn();
        ta.value = "";
        beforePre.textContent = t("tidy.loading");
        try {
          const res = await api("/analyzeCompact", "POST", { section: item.sectionTitle, file: item.file, level: selectedLevel });
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || "Preview failed");
          // Load live Before content for staleness hash
          const beforeRes = await api(`/getMemoryFile?filename=${encodeURIComponent(item.file)}&section=${encodeURIComponent(item.sectionTitle)}`, "GET");
          const beforeText = beforeRes.ok ? await beforeRes.text() : t("tidy.could-not-load-original");
          beforePre.textContent = beforeText;
          if (beforeRes.ok) chk.dataset.sectionHash = await _sha256Hex(beforeText);
          if (data.candidates && data.candidates.length > 0) {
            const c = data.candidates[0];
            ta.value = c.compactedText || "";
            ta.rows = Math.max(4, ta.value.split("\n").length + 1);
            if (c.tokenSavings) {
              savingsBadge.textContent = t("tidy.smaller", { n: c.tokenSavings });
              if (!savingsBadge.parentNode) badgeWrap.appendChild(savingsBadge);
            }
            chk.disabled = false;
            updateCompactConfirmBtn();
            previewsLoaded++;
            tallyEl.textContent = previewsLoaded === 1
              ? t("compact.tally-one", { cost: (previewsLoaded * 0.5).toFixed(1) })
              : t("compact.tally-many", { n: previewsLoaded, cost: (previewsLoaded * 0.5).toFixed(1) });
            tallyEl.classList.remove("hidden");
          } else {
            ta.value = "";
            beforePre.textContent += "\n\n" + t("tidy.no-compaction");
          }
        } catch (err) {
          beforePre.textContent = t("tidy.error", { error: errorText(err) });
          ta.value = "";
        }
        previewBtn.textContent = t("tidy.collapse");
        previewBtn.disabled = false;
      };

      previewBtn.addEventListener("click", () => {
        if (panel.classList.contains("open")) {
          panel.classList.remove("open");
          previewBtn.textContent = t("tidy.load");
        } else {
          panel.classList.add("open");
          previewBtn.textContent = t("tidy.collapse");
        }
      });

      skipBtn.addEventListener("click", () => {
        itemEl.remove();
        updateCompactConfirmBtn();
        const remaining = group.querySelectorAll(".compact-item").length;
        if (remaining === 0) group.remove();
        const totalRemaining = compactModalBody.querySelectorAll(".compact-item").length;
        const countEl = compactModalBody.querySelector(".compact-modal-count");
        if (countEl) countEl.textContent = t(totalRemaining === 1 ? "tidy.compact-count-one" : "tidy.compact-count-many", { n: totalRemaining });
      });

      chk.addEventListener("change", updateCompactConfirmBtn);

      itemEl.appendChild(row);
      itemEl.appendChild(panel);
      group.appendChild(itemEl);
    }

    compactModalBody.appendChild(group);
  }

  updateCompactConfirmBtn();
  compactModal.classList.remove("hidden");
}

function updateCompactConfirmBtn() {
  const count = compactModalBody.querySelectorAll(".compact-chk:checked:not(:disabled)").length;
  compactConfirm.textContent = t("modal.btn-compact-confirm", { n: count });
  compactConfirm.disabled = count === 0;
}

compactClose.addEventListener("click", () => compactModal.classList.add("hidden"));
compactCancel.addEventListener("click", () => compactModal.classList.add("hidden"));
compactConfirm.addEventListener("click", async () => {
  const checked = compactModalBody.querySelectorAll(".compact-chk:checked");

  // Validate all checked items before saving anything
  const items = [];
  let hasErrors = false;
  for (const chk of Array.from(checked)) {
    const itemEl = chk.closest(".compact-item");
    const ta = itemEl ? itemEl.querySelector("textarea") : null;
    const errEl = itemEl ? itemEl.querySelector(".compact-validation-error") : null;
    const beforePre = itemEl ? itemEl.querySelector(".compact-before-text") : null;
    if (!ta) continue;
    const compactedText = ta.value.trim();
    const error = validateCompactEdit(compactedText, chk.dataset.section, beforePre ? beforePre.textContent : null);
    if (error) {
      ta.classList.add("compact-ta-error");
      if (errEl) { errEl.textContent = error; errEl.classList.add("visible"); }
      // Open the edit panel so the error is visible
      const textArea = ta.closest(".compact-text-area");
      if (textArea && !textArea.classList.contains("open")) textArea.classList.add("open");
      hasErrors = true;
    } else {
      ta.classList.remove("compact-ta-error");
      if (errEl) errEl.classList.remove("visible");
      items.push({ filename: chk.dataset.file, sectionTitle: chk.dataset.section, compactedText, sectionHash: chk.dataset.sectionHash || undefined });
    }
  }
  if (hasErrors) return; // stay open, let user fix

  compactModal.classList.add("hidden");
  appendMessage("system", t(items.length === 1 ? "tidy.compacting-one" : "tidy.compacting-many", { n: items.length }));

  let totalSaved = 0;
  const succeeded = [];
  const failed = [];

  for (const item of items) {
    try {
      const res = await api("/compactSection", "POST", item);
      const data = await res.json();
      if (data.ok) {
        totalSaved += (data.saved || 0);
        succeeded.push(item.sectionTitle);
      } else {
        failed.push(`${item.sectionTitle} (${data.error})`);
      }
    } catch (err) {
      failed.push(`${item.sectionTitle} (${errorText(err)})`);
    }
  }

  const savedKb = (totalSaved / 1024).toFixed(1);
  let msg = t("tidy.compacted", { list: succeeded.join(", "), kb: savedKb });
  if (failed.length) msg += "\n" + t("tidy.failed-list", { list: failed.join(", ") });
  appendMessage("system", msg);
});

// ---- Delete Section ----
async function showDeleteModal(filename, section, sourceBtn = null, requireTitle = false, occurrenceIndex = null) {
  const confirmWord = requireTitle ? section.trim().toLowerCase() : "delete";
  deleteModalPending = { filename, section, btn: sourceBtn, confirmWord, occurrenceIndex };
  // Capture this pending reference so async fetch results (below) can be
  // discarded if the user opens a different delete modal before our fetch
  // resolves. Identity comparison avoids cross-contamination of openHash.
  const myPending = deleteModalPending;
  deleteModalTarget.textContent = `${filename} › ${section}`;
  deleteModalContent.textContent = t("everyday.loading");
  deleteModalInput.value = "";
  deleteModalInput.placeholder = requireTitle ? t("everyday.delete-title-ph", { section }) : t("modal.delete-ph");
  // Say which word to type: the record's name when that is what's checked.
  const typeHint = deleteModal.querySelector('[data-i18n-html="everyday.delete-type-html"]');
  if (typeHint) typeHint.innerHTML = requireTitle ? t("everyday.delete-type-title-html", { section: escapeHtml(section) }) : t("everyday.delete-type-html");
  deleteModalConfirm.disabled = true;
  // Show archive warning when deleting from an archive file
  const archiveWarning = deleteModal.querySelector(".delete-archive-warning");
  if (filename.startsWith("archive_") || filename.startsWith("deeparchive_")) {
    const isDeep = filename.startsWith("deeparchive_");
    const warnText = t(isDeep ? "everyday.delete-warn-cold" : "everyday.delete-warn-archive");
    if (!archiveWarning) {
      const warn = document.createElement("div");
      warn.className = "delete-modal-warning delete-archive-warning";
      warn.textContent = warnText;
      deleteModalTarget.insertAdjacentElement("afterend", warn);
    } else {
      archiveWarning.textContent = warnText;
    }
  } else if (archiveWarning) {
    archiveWarning.remove();
  }
  deleteModal.classList.remove("hidden");
  try {
    const occQs = occurrenceIndex !== null ? `&occurrenceIndex=${occurrenceIndex}` : "";
    const res = await api(`/getMemoryFile?filename=${encodeURIComponent(filename)}&section=${encodeURIComponent(section)}${occQs}`, "GET");
    if (res.ok) {
      const text = await res.text();
      deleteModalContent.textContent = text;
      // Stash the section's open-time SHA-256 on the pending state so the
      // confirm click can send it as sectionHash for optimistic concurrency.
      const hash = await _sha256Hex(text);
      // Only stamp openHash if the pending object is still OURS — guards
      // against modal-A/modal-B cross-contamination if the user opens a
      // second delete modal before our async fetch resolves.
      if (deleteModalPending === myPending) deleteModalPending.openHash = hash;
    } else {
      deleteModalContent.textContent = t("everyday.load-failed");
    }
  } catch {
    deleteModalContent.textContent = t("everyday.load-failed");
  }
}

deleteModalInput.addEventListener("input", () => {
  deleteModalConfirm.disabled = deleteModalInput.value.trim().toLowerCase() !== (deleteModalPending?.confirmWord || "delete");
});

function closeDeleteModal() {
  deleteModal.classList.add("hidden");
  deleteModalPending = null;
  deleteModalInput.value = "";
  // Re-enable input — it may have been frozen if the user dismissed
  // the modal while the /deleteSection api call was still in flight.
  // Without this, the next open would have a permanently-disabled input
  // and the user couldn't type the confirm word.
  deleteModalInput.disabled = false;
  deleteModalConfirm.disabled = true;
}

deleteModalCancel.addEventListener("click", closeDeleteModal);
deleteModal.addEventListener("click", e => { if (e.target === deleteModal) closeDeleteModal(); });

deleteModalConfirm.addEventListener("click", async () => {
  if (!deleteModalPending) return;
  const { filename, section, btn, occurrenceIndex, openHash } = deleteModalPending;
  // Disable the confirm button + freeze input but KEEP the modal visible
  // until we know the api call's outcome. Modal needs to stay rendered so
  // the conflict banner has a visible container; we hide it only on
  // success or on a non-conflict error below.
  deleteModalConfirm.disabled = true;
  deleteModalInput.disabled = true;
  try {
    const sectionHash = openHash || "";
    const res = await api("/deleteSection", "POST", { filename, section, ...(occurrenceIndex !== null ? { occurrenceIndex } : {}), ...(sectionHash ? { sectionHash } : {}) });
    const data = await res.json();
    if (await handleConflict(res, data, {
      container: deleteModal.querySelector(".delete-modal-inner") || deleteModal,
      onReload: async () => {
        // Re-open the modal with fresh content. showDeleteModal resets all
        // state (Loading… placeholder, confirm-disabled, input cleared,
        // re-fetches content) so the user sees the latest version and can
        // decide whether to proceed.
        await showDeleteModal(filename, section, btn, false, occurrenceIndex);
      },
    })) {
      // Re-enable input in case the user dismisses the banner instead of
      // reloading — they can edit the confirm word and re-confirm against
      // the same (now stale) sectionHash, which the worker will 409 again.
      // Reload is the right path; this is back-compat.
      deleteModalInput.disabled = false;
      return;
    }
    // Past the conflict check — proceed with normal success/error path.
    // Hide the modal and null pending NOW so the rest of the handler
    // doesn't see stale state if the user clicks again.
    deleteModal.classList.add("hidden");
    deleteModalPending = null;
    deleteModalInput.value = "";
    deleteModalInput.disabled = false;
    if (data.ok) {
      appendMessage("system", t("everyday.deleted", { section, file: filename }));
      refreshNotes();
      if (btn) {
        btn.classList.add("delete-result-done");
        btn.disabled = true;
      }
      // Cold storage delete shifts the deep-record count — refresh the 🔐 badge.
      if (filename.startsWith("deeparchive_")) refreshDeepBadge();
    } else {
      appendMessage("system", t("everyday.delete-failed", { error: data.error }));
    }
  } catch (err) {
    appendMessage("system", t("everyday.delete-failed", { error: errorText(err) }));
    // Mirror the success-path cleanup so a thrown api error doesn't leave
    // the modal stuck visible with confirm + input frozen. Without this,
    // the user is locked into the modal with no way to retry except
    // clicking Cancel/backdrop (which then hits N1, now fixed).
    deleteModal.classList.add("hidden");
    deleteModalPending = null;
    deleteModalInput.value = "";
    deleteModalInput.disabled = false;
    deleteModalConfirm.disabled = true;
  }
});

// ---- Keyword highlight helper ----
function highlightKeyword(text, keyword) {
  const safe = String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (!keyword) return safe;
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
}

// ---- Edit Section ----
async function runEditSection(file, sectionName, keyword, occurrenceIndex) {
  const activeFiles = ["people.md", "reflections.md", "fragments.md", "loops.md"];
  const archiveFiles = ["archive_people.md", "archive_reflections.md", "archive_fragments.md", "archive_loops.md"];
  const filesToSearch = file ? [file] : (archiveMode ? [...activeFiles, ...archiveFiles] : activeFiles);
  for (const f of filesToSearch) {
    try {
      const occQs = (occurrenceIndex !== null && occurrenceIndex !== undefined) ? `&occurrenceIndex=${occurrenceIndex}` : "";
      const res = await api(`/getMemoryFile?filename=${encodeURIComponent(f)}&section=${encodeURIComponent(sectionName)}${occQs}`, "GET");
      if (res.ok) {
        const text = await res.text();
        // Set when the worker matched an interior (###) heading and opened the
        // H2 record containing it instead — see findSubsectionParent in
        // worker.js. Percent-encoded because header values are latin-1.
        const resolvedRaw = res.headers.get("X-Resolved-Section");
        const resolved = resolvedRaw ? decodeURIComponent(resolvedRaw) : null;
        if (text && !text.startsWith("Section not found")) {
          // Pass occurrenceIndex through to showEditModal so currentEditTarget
          // (used by the Delete-record button) carries the correct instance
          // when the file has duplicate-named sections.
          //
          // On a resolved subsection, edit the PARENT: that is the addressable
          // record, and it is what Save and Delete will target — carrying the
          // ### name here would make Delete-record fail or aim at the wrong
          // thing. The requested name becomes the highlight keyword so the user
          // still lands on the subsection they clicked. occurrenceIndex counted
          // interior headings, so it does not apply to the parent.
          showEditModal(
            resolved || sectionName,
            f,
            text,
            resolved ? sectionName : keyword,
            resolved ? null : (occurrenceIndex !== undefined ? occurrenceIndex : null),
          );
          return;
        }
      }
    } catch {}
  }
  appendMessage("system", t("tidy.not-found", { section: sectionName }));
}

// ---- Find bar state ----
let _findMatches = [];
let _findIndex = 0;
let _tierMovePending = null;

function findAllMatches(text, keyword) {
  const matches = [];
  if (!keyword) return matches;
  const lower = text.toLowerCase();
  const kw = keyword.toLowerCase();
  let i = 0;
  while ((i = lower.indexOf(kw, i)) !== -1) {
    matches.push(i);
    i += kw.length;
  }
  return matches;
}

function scrollTaToMatch(idx, keyword) {
  const content = editModalTa.value;
  const linesBefore = content.slice(0, idx).split("\n").length - 1;
  const lineHeight = parseFloat(getComputedStyle(editModalTa).lineHeight) || 20;
  editModalTa.scrollTop = Math.max(0, (linesBefore - 2) * lineHeight);
  editModalTa.focus();
  editModalTa.setSelectionRange(idx, idx + keyword.length);
}

function updateFindLabel() {
  if (!_findMatches.length) {
    editModalFindLabel.textContent = t("tidy.find-none");
  } else {
    editModalFindLabel.textContent = t("tidy.find-pos", { i: _findIndex + 1, n: _findMatches.length, word: editModalTa.dataset.highlightKeyword });
  }
}

editModalFindNext.addEventListener("click", () => {
  if (!_findMatches.length) return;
  _findIndex = (_findIndex + 1) % _findMatches.length;
  scrollTaToMatch(_findMatches[_findIndex], editModalTa.dataset.highlightKeyword);
  updateFindLabel();
});

editModalFindPrev.addEventListener("click", () => {
  if (!_findMatches.length) return;
  _findIndex = (_findIndex - 1 + _findMatches.length) % _findMatches.length;
  scrollTaToMatch(_findMatches[_findIndex], editModalTa.dataset.highlightKeyword);
  updateFindLabel();
});

function buildChecklistPanel(content, sectionTitle, file) {
  editModalChecklist.innerHTML = "";
  if (file !== "loops.md") { editModalChecklist.classList.add("hidden"); return; }

  const lines = content.split("\n");
  const items = [];
  let inNextSteps = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^###\s+Next Steps/i.test(line)) { inNextSteps = true; continue; }
    if (/^###/.test(line)) { inNextSteps = false; continue; }
    const cm = line.match(/^[-–]\s+(\[[ x]\])\s+(.+)/i);
    if (cm) {
      items.push({ lineText: line, label: cm[2].trim(), checked: cm[1].toLowerCase() === "[x]", isLegacy: false });
      continue;
    }
    if (inNextSteps && /^[-–]\s+\S/.test(line) && !/^[-–]\s+\w+:/i.test(line)) {
      items.push({ lineText: line, label: line.replace(/^[-–]\s+/, "").trim(), checked: false, isLegacy: true });
    }
  }

  if (!items.length) { editModalChecklist.classList.add("hidden"); return; }
  editModalChecklist.classList.remove("hidden");

  for (const item of items) {
    const row = document.createElement("div");
    row.className = "checklist-item" + (item.checked ? " done" : "");
    const box = document.createElement("span");
    box.className = "checklist-box";
    box.textContent = item.checked ? "✓" : "";
    const lbl = document.createElement("span");
    lbl.className = "checklist-label";
    lbl.textContent = item.label;
    row.appendChild(box);
    row.appendChild(lbl);

    row.addEventListener("click", async () => {
      if (row.dataset.busy || editModalChecklist.dataset.panelBusy) return;
      editModalChecklist.dataset.panelBusy = "1"; // panel-level lock prevents racing taps
      row.dataset.busy = "1";
      row.classList.add("saving");

      const prevChecked = item.checked;
      const prevLine = item.lineText;
      const prevLegacy = item.isLegacy;
      const newLine = prevLegacy
        ? "– [x] " + item.label
        : prevChecked
          ? prevLine.replace(/\[x\]/i, "[ ]")
          : prevLine.replace("[ ]", "[x]");

      // Optimistic update
      item.checked = prevLegacy ? true : !prevChecked;
      item.isLegacy = false;
      item.lineText = newLine;
      row.className = "checklist-item" + (item.checked ? " done" : "") + " saving";
      box.textContent = item.checked ? "✓" : "";

      try {
        const res = await api("/patchMemoryFile", "POST", {
          filename: file,
          section: sectionTitle,
          ops: [{ op: "replace-bullet", old: prevLine, new: newLine }],
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Update failed");

        // Update textarea in-place so unsaved edits are preserved
        editModalTa.value = editModalTa.value.replace(prevLine, newLine);
        editModalTa.dataset.originalContent = editModalTa.dataset.originalContent.replace(prevLine, newLine);
        editModalTa.dataset.openHash = await _sha256Hex(editModalTa.value);
      } catch (err) {
        // Revert
        item.checked = prevChecked;
        item.isLegacy = prevLegacy;
        item.lineText = prevLine;
        row.className = "checklist-item" + (prevChecked ? " done" : "");
        box.textContent = prevChecked ? "✓" : "";
        showToast(t("everyday.checklist-failed", { error: errorText(err) }));
      }
      row.classList.remove("saving");
      delete row.dataset.busy;
      delete editModalChecklist.dataset.panelBusy;
    });

    editModalChecklist.appendChild(row);
  }
}

// ---- Photo strip (edit modal) ----

const photoStripEl = document.getElementById("edit-modal-photo-strip");
const photoLightbox = document.getElementById("photo-lightbox");
const photoLightboxImg = document.getElementById("photo-lightbox-img");
const photoLightboxPrev = document.getElementById("photo-lightbox-prev");
const photoLightboxNext = document.getElementById("photo-lightbox-next");
let _lightboxFilenames = [];
let _lightboxIndex = 0;
let _lightboxObjectUrls = {};  // cache: filename → objectUrl string
let _photoFetchInFlight = {}; // in-flight promise dedupe: filename → Promise<string>

async function fetchPhotoObjectUrl(filename) {
  if (_lightboxObjectUrls[filename]) return _lightboxObjectUrls[filename];
  if (_photoFetchInFlight[filename]) return _photoFetchInFlight[filename];
  const p = (async () => {
    try {
      const r = await api("/photo/" + encodeURIComponent(filename) + "?_t=" + Date.now(), "GET");
      if (!r.ok) return "";
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      _lightboxObjectUrls[filename] = url;
      return url;
    } catch { return ""; }
    finally { delete _photoFetchInFlight[filename]; }
  })();
  _photoFetchInFlight[filename] = p;
  return p;
}

function openLightbox(filenames, index) {
  _lightboxFilenames = filenames;
  _lightboxIndex = index;
  fetchPhotoObjectUrl(filenames[index]).then(url => { if (url) photoLightboxImg.src = url; });
  photoLightboxPrev.classList.toggle("hidden", filenames.length <= 1);
  photoLightboxNext.classList.toggle("hidden", filenames.length <= 1);
  photoLightbox.classList.remove("hidden");
}

function closeLightbox() {
  photoLightbox.classList.add("hidden");
  photoLightboxImg.src = "";
  // Do NOT revoke URLs here — the photo strip (also inside the edit modal) is
  // still open and shares the same _lightboxObjectUrls cache. Revocation happens
  // in closeEditModal() when the edit modal is fully dismissed.
}

function closeEditModal() {
  editModal.classList.add("hidden");
  currentEditTarget = null;
  refreshNotes(); // My notes may be open underneath
  for (const url of Object.values(_lightboxObjectUrls)) {
    try { URL.revokeObjectURL(url); } catch {}
  }
  _lightboxObjectUrls = {};
}

document.getElementById("photo-lightbox").addEventListener("click", e => {
  if (e.target === photoLightbox || e.target.classList.contains("photo-lightbox-backdrop")) closeLightbox();
});

photoLightboxPrev.addEventListener("click", e => {
  e.stopPropagation();
  _lightboxIndex = (_lightboxIndex - 1 + _lightboxFilenames.length) % _lightboxFilenames.length;
  fetchPhotoObjectUrl(_lightboxFilenames[_lightboxIndex]).then(url => { if (url) photoLightboxImg.src = url; });
});

photoLightboxNext.addEventListener("click", e => {
  e.stopPropagation();
  _lightboxIndex = (_lightboxIndex + 1) % _lightboxFilenames.length;
  fetchPhotoObjectUrl(_lightboxFilenames[_lightboxIndex]).then(url => { if (url) photoLightboxImg.src = url; });
});

// Tap on image closes lightbox
photoLightboxImg.addEventListener("click", closeLightbox);

// Keyboard: Escape closes, arrows navigate
document.addEventListener("keydown", e => {
  if (photoLightbox.classList.contains("hidden")) return;
  if (e.key === "Escape") { closeLightbox(); return; }
  if (e.key === "ArrowLeft" && _lightboxFilenames.length > 1) {
    _lightboxIndex = (_lightboxIndex - 1 + _lightboxFilenames.length) % _lightboxFilenames.length;
    const snapIdx = _lightboxIndex;
    fetchPhotoObjectUrl(_lightboxFilenames[snapIdx]).then(url => { if (url && _lightboxIndex === snapIdx) photoLightboxImg.src = url; });
  }
  if (e.key === "ArrowRight" && _lightboxFilenames.length > 1) {
    _lightboxIndex = (_lightboxIndex + 1) % _lightboxFilenames.length;
    const snapIdx = _lightboxIndex;
    fetchPhotoObjectUrl(_lightboxFilenames[snapIdx]).then(url => { if (url && _lightboxIndex === snapIdx) photoLightboxImg.src = url; });
  }
});

function makePhotoThumb(filename, photoLine, file, section) {
  const wrap = document.createElement("div");
  wrap.className = "photo-thumb-wrap";

  const img = document.createElement("img");
  img.alt = filename;
  img.loading = "lazy";
  fetchPhotoObjectUrl(filename).then(url => { if (url) img.src = url; });
  wrap.appendChild(img);

  const delBtn = document.createElement("button");
  delBtn.className = "photo-thumb-delete";
  delBtn.textContent = "✕";
  delBtn.title = t("everyday.delete-photo");
  delBtn.setAttribute("aria-label", t("everyday.delete-photo"));
  delBtn.addEventListener("click", async e => {
    e.stopPropagation();
    if (delBtn.dataset.busy) return;
    delBtn.dataset.busy = "1";
    try {
      // KV patch first — if this fails, the R2 binary is still intact (recoverable)
      const pr = await api("/patchMemoryFile", "POST", {
        filename: file,
        section: section,
        ops: [{ op: "delete-bullet", text: photoLine }],
        ...(editModalTa.dataset.openHash ? { sectionHash: editModalTa.dataset.openHash } : {}),
      });
      const pd = await pr.json();
      if (!pd.ok) throw new Error(pd.error || "Could not remove photo reference");
      // R2 delete after KV patch succeeds — a stranded orphan is recoverable via /audit deep;
      // a deleted binary with the ref intact leaves a permanently broken thumbnail.
      const dr = await api("/deletePhoto", "POST", { filename });
      const dd = await dr.json();
      if (!dd.ok && dd.error !== "not_found") {
        showToast(t("everyday.photo-r2-failed", { error: dd.error }));
      }
      // Remove the photo line from the textarea using the exact matched text (handles both – and -)
      const linePattern = photoLine.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const newContent = editModalTa.value
        .replace(new RegExp(linePattern + "\\n"), "")
        .replace(new RegExp(linePattern), "");
      editModalTa.value = newContent;
      editModalTa.dataset.originalContent = editModalTa.dataset.originalContent
        .replace(new RegExp(linePattern + "\\n"), "")
        .replace(new RegExp(linePattern), "");
      // Fetch the section fresh so openHash matches what KV actually wrote
      try {
        const fr = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}&section=${encodeURIComponent(section)}`, "GET");
        const freshContent = fr.ok ? await fr.text() : newContent;
        editModalTa.dataset.openHash = await _sha256Hex(freshContent);
      } catch {
        editModalTa.dataset.openHash = await _sha256Hex(newContent);
      }
      // Revoke cached objectUrl for this photo
      if (_lightboxObjectUrls[filename]) {
        try { URL.revokeObjectURL(_lightboxObjectUrls[filename]); } catch {}
        delete _lightboxObjectUrls[filename];
      }
      // Keep the inline-chip cache in sync for whichever record this was
      setRecordPhotos(file, section, [...newContent.matchAll(/[–-] Photo: (.+)/g)].map(m => m[1].trim()));
      renderPhotoStrip(file, newContent, section);
    } catch (err) {
      showToast(t("toast.photo-delete-failed", { error: err.message }));
    }
    delete delBtn.dataset.busy;
  });
  wrap.appendChild(delBtn);

  return wrap;
}

function renderPhotoStrip(file, content, section) {
  photoStripEl.innerHTML = "";
  photoStripEl.classList.remove("hidden");
  // Capture both the filename and the exact line text so delete-bullet sends the right dash char
  const photoMatches = [...content.matchAll(/^([–-] Photo: (.+))$/gm)];
  const photoLines = photoMatches.map(m => ({ filename: m[2].trim(), line: m[1].trim() }));

  const addTile = document.createElement("div");
  addTile.className = "photo-add-tile";
  addTile.title = t("photo.strip.add");
  addTile.textContent = photoLines.length === 0 ? `📎 ${t("photo.strip.add")}` : "+";
  addTile.setAttribute("role", "button");
  addTile.setAttribute("tabindex", "0");
  addTile.setAttribute("aria-label", t("photo.strip.add"));
  addTile.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); addTile.click(); }
  });
  addTile.addEventListener("click", () => {
    if (photoStripEl.dataset.photoStripBusy) return;
    const input = document.getElementById("edit-modal-photo-input");
    input.dataset.targetFile = file;
    input.dataset.targetSection = section;
    input.value = ""; // reset so the same file can be re-picked
    input.click();
  });

  if (photoLines.length === 0) {
    photoStripEl.appendChild(addTile);
  } else {
    const label = document.createElement("div");
    label.className = "photo-strip-label";
    label.textContent = t("photo.strip.label", { n: photoLines.length });
    photoStripEl.appendChild(label);
    const row = document.createElement("div");
    row.className = "photo-strip-row";
    const filenames = photoLines.map(p => p.filename);
    for (let i = 0; i < photoLines.length; i++) {
      const thumb = makePhotoThumb(photoLines[i].filename, photoLines[i].line, file, section);
      thumb.addEventListener("click", () => openLightbox(filenames, i));
      row.appendChild(thumb);
    }
    row.appendChild(addTile);
    photoStripEl.appendChild(row);
  }
}

// Insert a "– Photo: <filename>" line into a section's ### Photos block,
// creating the block if it doesn't exist yet.
function _applyPhotoLine(text, photoLine) {
  const photosHeadingRe = /^### Photos\s*$/m;
  if (photosHeadingRe.test(text)) {
    // Append after the last existing – Photo: line (matches worker's append-lines behavior)
    const lines = text.split("\n");
    let lastPhotoIdx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (/^[–-] Photo: /.test(lines[i])) lastPhotoIdx = i;
    }
    if (lastPhotoIdx >= 0) {
      lines.splice(lastPhotoIdx + 1, 0, photoLine);
      return lines.join("\n");
    }
    return text.replace(photosHeadingRe, m => m + "\n" + photoLine);
  } else {
    return text.trimEnd() + "\n### Photos\n" + photoLine + "\n";
  }
}

document.getElementById("edit-modal-photo-input").addEventListener("change", async function () {
  const file = this.files[0];
  if (!file) return;
  const targetFile = this.dataset.targetFile;
  const targetSection = this.dataset.targetSection;
  const strip = document.getElementById("edit-modal-photo-strip");

  // Reject non-images (accept includes pdf/text to force the Camera action sheet on Android)
  if (!file.type.startsWith("image/")) {
    showToast(t("everyday.photo-not-image"));
    return;
  }
  // HEIC passes the image/ check but isn't a supported format
  if (file.type === "image/heic" || file.type === "image/heif") {
    showToast(t("everyday.photo-heic"));
    return;
  }

  // Client-side size guard (worker caps at ~15 MB binary, catch it early)
  if (file.size > 10 * 1024 * 1024) {
    showToast(t("everyday.photo-too-large"));
    return;
  }

  // Derive a proposed filename: prefix-slug-1.ext
  // Use MIME type for the extension — file.name may say .heic even when iOS
  // auto-converted to JPEG, which would fail the server's pattern check.
  const _mimeToExt = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
  const _nameExt = (file.name.split(".").pop() || "").toLowerCase().replace("jpeg", "jpg");
  const ext = _mimeToExt[file.type] || (["jpg","png","webp","gif"].includes(_nameExt) ? _nameExt : "jpg");
  // Use .includes() so archived tiers (e.g. archive_people.md) get the right prefix
  const prefix = targetFile.includes("people") ? "person"
    : targetFile.includes("reflection") ? "reflection"
    : targetFile.includes("fragment") ? "fragment"
    : "loop";
  const slug = (targetSection
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // strip combining accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")) || "record"; // fallback for non-Latin names
  const proposedFilename = `${prefix}-${slug}-1.${ext}`;

  // Prevent concurrent uploads
  if (strip.dataset.photoStripBusy) return;
  strip.dataset.photoStripBusy = "1";

  // Spinner placeholder — insert before the "+" add tile inside the thumb row (or strip if empty)
  const spinner = document.createElement("div");
  spinner.className = "photo-thumb-loading";
  spinner.textContent = "⏳";
  const thumbRow = strip.querySelector(".photo-strip-row") || strip;
  thumbRow.insertBefore(spinner, thumbRow.lastChild);

  try {
    // Read file as base64
    const imageBase64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    // Upload to R2
    const upRes = await api("/uploadPhoto", "POST", {
      filename: proposedFilename,
      imageBase64,
      mimeType: file.type || "image/jpeg",
    });
    const upData = await upRes.json();
    if (!upData.ok) {
      showToast(upData.error === "r2_not_configured"
        ? t("everyday.photo-r2-missing")
        : t("everyday.upload-failed", { error: upData.error || t("tidy.unknown-error") }));
      spinner.remove();
      return;
    }
    const confirmedFilename = upData.filename || proposedFilename;

    // Add "– Photo: filename" to section in KV via append-lines
    // Pass sectionHash so concurrent edits from another device still trigger a 409
    const patchRes = await api("/patchMemoryFile", "POST", {
      filename: targetFile,
      section: targetSection,
      ops: [{ op: "append-lines", subsection: "Photos", lines: `– Photo: ${confirmedFilename}` }],
      ...(editModalTa.dataset.openHash ? { sectionHash: editModalTa.dataset.openHash } : {}),
    });
    const patchData = await patchRes.json();
    if (!patchData.ok) {
      showToast(t("everyday.photo-ref-failed", { error: patchData.error || "unknown error" }));
      // R2 upload succeeded but KV write failed — remove the orphaned object
      await api("/deletePhoto", "POST", { filename: confirmedFilename }).catch(() => {});
      spinner.remove();
      return;
    }

    // In-place update of textarea and originalContent so Save doesn't clobber the new line
    const photoLine = `– Photo: ${confirmedFilename}`;
    const newVal = _applyPhotoLine(editModalTa.value, photoLine);
    editModalTa.value = newVal;
    editModalTa.dataset.originalContent = _applyPhotoLine(editModalTa.dataset.originalContent, photoLine);

    // Refresh openHash against what KV actually wrote (same pattern as photo delete fix)
    try {
      const fr = await api(`/getMemoryFile?filename=${encodeURIComponent(targetFile)}&section=${encodeURIComponent(targetSection)}`, "GET");
      const freshContent = fr.ok ? await fr.text() : newVal;
      editModalTa.dataset.openHash = await _sha256Hex(freshContent);
    } catch {
      editModalTa.dataset.openHash = await _sha256Hex(newVal);
    }

    // Keep the inline-chip cache in sync for whichever record this was
    addRecordPhoto(targetFile, targetSection, confirmedFilename);

    // Re-render the strip with the new thumbnail
    spinner.remove();
    renderPhotoStrip(targetFile, newVal, targetSection);

  } catch (err) {
    showToast(t("everyday.photo-attach-failed", { error: errorText(err) }));
    spinner.remove();
  } finally {
    delete strip.dataset.photoStripBusy;
  }
});

async function showEditModal(sectionTitle, file, content, keyword, occurrenceIndex = null) {
  // Set the delete-target every time the modal opens — every entry path
  // (runEditSection, /browse click, audit Open button) flows through here.
  currentEditTarget = { filename: file, section: sectionTitle, occurrenceIndex };
  editModalSectionName.textContent = `${file.replace(".md", "").toUpperCase()} › ${sectionTitle}`;
  const tier = file.startsWith("deeparchive_") ? "cold" : file.startsWith("archive_") ? "archive" : "active";
  editModalTierBadge.textContent = tierLabel(tier);
  editModalTierBadge.className = `edit-modal-tier-badge tier-${tier}`;
  editModalTa.value = content;
  editModalTa.dataset.originalContent = content;
  // Section hash captured at MODAL-OPEN time, not at save time. Save-time
  // hashing would defeat the purpose (we'd hash whatever the file currently
  // is, which may already include another tab's write). This hash is the
  // baseline against which the worker checks "did this section change
  // since the user started looking at it?"
  editModalTa.dataset.openHash = await _sha256Hex(content);
  editModalTa.rows = Math.max(10, content.split("\n").length + 2);
  editModalTa.dataset.file = file;
  editModalTa.dataset.section = sectionTitle;
  editModalTa.dataset.highlightKeyword = keyword || "";
  buildChecklistPanel(content, sectionTitle, file);
  renderPhotoStrip(file, content, sectionTitle);
  resetTierButtons(tier);
  editModalTa.style.background = "";
  editModalTa.classList.remove("compact-ta-error");
  editModalError.classList.remove("visible");
  editModalError.textContent = "";
  // Set up find bar
  if (keyword) {
    _findMatches = findAllMatches(content, keyword);
    _findIndex = 0;
    updateFindLabel();
    editModalFindbar.classList.remove("hidden");
  } else {
    _findMatches = [];
    editModalFindbar.classList.add("hidden");
  }
  editModal.classList.remove("hidden");
  setTimeout(() => {
    const modalBody = editModal.querySelector(".edit-modal-body");
    if (modalBody) modalBody.scrollTop = 0;
    if (keyword && _findMatches.length) {
      // Keyword search: focus and scroll to the first match
      editModalTa.focus();
      scrollTaToMatch(_findMatches[0], keyword);
    }
    // No unconditional focus — on mobile this pops the keyboard immediately,
    // pushing the photo strip and checklist out of view before the user can see them.
  }, 50);
}



editModalClose.addEventListener("click", () => { closeEditModal(); });
editModalCancel.addEventListener("click", () => { closeEditModal(); });
editModalDelete.addEventListener("click", () => {
  if (!currentEditTarget) return;
  const target = currentEditTarget; // capture before closeEditModal clears it
  closeEditModal();
  showDeleteModal(target.filename, target.section, null, false, target.occurrenceIndex);
});
editModalTa.addEventListener("input", () => {
  editModalTa.classList.remove("compact-ta-error");
  editModalError.classList.remove("visible");
  // Keep find bar match count in sync as content changes
  const kw = editModalTa.dataset.highlightKeyword;
  if (kw) {
    _findMatches = findAllMatches(editModalTa.value, kw);
    _findIndex = Math.min(_findIndex, Math.max(0, _findMatches.length - 1));
    updateFindLabel();
  }
});
editModalSave.addEventListener("click", async () => {
  const compactedText = editModalTa.value.trim();
  const sectionTitle = editModalTa.dataset.section;
  const filename = editModalTa.dataset.file;
  const error = validateCompactEdit(compactedText, sectionTitle, null, /* allowHeaderChange */ true);
  if (error) {
    editModalTa.classList.add("compact-ta-error");
    editModalError.textContent = error;
    editModalError.classList.add("visible");
    return;
  }
  editModalSave.disabled = true;
  editModalSave.textContent = t("everyday.saving");
  try {
    const sectionHash = editModalTa.dataset.openHash || "";
    const occIdx = currentEditTarget?.occurrenceIndex;
    const res = await api("/replaceSection", "POST", { filename, sectionTitle, compactedText, ...(sectionHash ? { sectionHash } : {}), ...(typeof occIdx === "number" ? { occurrenceIndex: occIdx } : {}) });
    const data = await res.json();
    // Optimistic-concurrency conflict path. Banner shows reload-and-retry;
    // on Reload we re-fetch the section and refresh the editor so the user
    // sees the other tab's writes and can retry.
    if (await handleConflict(res, data, {
      container: editModal.querySelector(".edit-modal-inner") || editModal,
      onReload: async () => {
        try {
          const r = await api(`/getMemoryFile?filename=${encodeURIComponent(filename)}&section=${encodeURIComponent(sectionTitle)}`, "GET");
          if (!r.ok) { editModalError.textContent = t("everyday.reload-failed"); editModalError.classList.add("visible"); return; }
          const fresh = await r.text();
          editModalTa.value = fresh;
          editModalTa.dataset.originalContent = fresh;
          editModalTa.dataset.openHash = await _sha256Hex(fresh);
          editModalTa.classList.remove("compact-ta-error");
          editModalError.classList.remove("visible");
        } catch (e) {
          editModalError.textContent = t("everyday.reload-failed-detail", { error: errorText(e) });
          editModalError.classList.add("visible");
        }
      },
    })) {
      editModalSave.disabled = false;
      editModalSave.textContent = t("modal.btn-edit-save");
      return;
    }
    if (data.ok) {
      closeEditModal();
      appendMessage("system", t("everyday.saved", { title: sectionTitle }));
    } else {
      editModalTa.classList.add("compact-ta-error");
      editModalError.textContent = data.error || t("tidy.save-failed-short");
      editModalError.classList.add("visible");
    }
  } catch (err) {
    editModalError.textContent = errorText(err);
    editModalError.classList.add("visible");
  } finally {
    editModalSave.disabled = false;
    editModalSave.textContent = t("modal.btn-edit-save");
  }
});

// ---- Edit Modal tier-move buttons ----
// Labels are looked up when shown (not stored here), so they follow the
// language the app is in.
const TIER_BTN_CONFIGS = {
  active:  [{ target: "archive", label: "tidy.to-archive" }, { target: "cold",    label: "tidy.to-cold"    }],
  archive: [{ target: "active",  label: "tidy.to-active"  }, { target: "cold",    label: "tidy.to-cold"    }],
  cold:    [{ target: "active",  label: "tidy.to-active"  }, { target: "archive", label: "tidy.to-archive" }],
};
function tierLabel(tier) { return t(`tidy.tier-label-${tier === "cold" ? "cold" : tier === "archive" ? "archive" : "active"}`); }

function resetTierButtons(tier) {
  _tierMovePending = null;
  editModalMoveBtn1.classList.remove("active");
  editModalMoveBtn2.classList.remove("active");
  editModalConfirmStrip.classList.add("hidden");
  editModalConfirmMove.disabled = false;
  if (!tier) {
    const f = editModalTa.dataset.file || "";
    tier = f.startsWith("deeparchive_") ? "cold" : f.startsWith("archive_") ? "archive" : "active";
  }
  const [c1, c2] = TIER_BTN_CONFIGS[tier] || TIER_BTN_CONFIGS.active;
  editModalMoveBtn1.textContent = t(c1.label);
  editModalMoveBtn1.dataset.target = c1.target;
  editModalMoveBtn2.textContent = t(c2.label);
  editModalMoveBtn2.dataset.target = c2.target;
  editModalMoveBtn1.disabled = false;
  editModalMoveBtn2.disabled = false;
  // Show ✓ Close Loop / ↩ Reopen based on loop status
  const file = editModalTa.dataset.file || "";
  const isLoop = file === "loops.md";
  const content = editModalTa.value || "";
  const alreadyClosed = /^[-–]\s+Status:\s*(Closed|Resolved)/im.test(content);
  editModalCloseLoopBtn.classList.toggle("hidden", !isLoop || alreadyClosed);
  editModalReopenBtn.classList.toggle("hidden", !isLoop || !alreadyClosed);
}

editModalCloseLoopBtn.addEventListener("click", async () => {
  const file = editModalTa.dataset.file || "";
  const section = editModalTa.dataset.section || "";
  if (!file || !section) return;
  editModalCloseLoopBtn.disabled = true;
  editModalCloseLoopBtn.textContent = t("everyday.closing");
  try {
    const today = new Date().toLocaleDateString("en-CA");
    const res = await api("/patchMemoryFile", "POST", {
      filename: file,
      section,
      ops: [
        { op: "set-field", field: "Status", value: "Closed" },
        { op: "set-field", field: "Closed", value: today },
      ],
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Close failed");
    showToast(t("everyday.loop-closed"));
    editModalCloseLoopBtn.classList.add("hidden");
    // Refresh textarea + openHash + originalContent so subsequent Save/Archive don't 409
    const updated = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}&section=${encodeURIComponent(section)}`, "GET");
    if (updated.ok) {
      const fresh = await updated.text();
      editModalTa.value = fresh;
      editModalTa.dataset.originalContent = fresh;
      editModalTa.dataset.openHash = await _sha256Hex(fresh);
      resetTierButtons();
    }
  } catch (err) {
    showToast(t("tidy.close-failed", { error: errorText(err) }));
  } finally {
    editModalCloseLoopBtn.disabled = false;
    editModalCloseLoopBtn.textContent = t("everyday.close-loop");
  }
});

editModalReopenBtn.addEventListener("click", async () => {
  const file = editModalTa.dataset.file || "";
  const section = editModalTa.dataset.section || "";
  if (!file || !section) return;
  editModalReopenBtn.disabled = true;
  editModalReopenBtn.textContent = t("everyday.reopening");
  try {
    const res = await api("/patchMemoryFile", "POST", {
      filename: file,
      section,
      ops: [
        { op: "set-field", field: "Status", value: "Open" },
        { op: "delete-bullet", text: (editModalTa.value.match(/^[-–]\s+Closed:\s*.+$/m) || [""])[0].trim() },
      ].filter(op => op.op !== "delete-bullet" || op.text),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Reopen failed");
    const fresh = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}&section=${encodeURIComponent(section)}`, "GET");
    if (fresh.ok) {
      const updated = await fresh.text();
      editModalTa.value = updated;
      editModalTa.dataset.originalContent = updated;
      editModalTa.dataset.openHash = await _sha256Hex(updated);
      buildChecklistPanel(updated, section, file);
      resetTierButtons();
    }
    showToast(t("everyday.loop-reopened"));
  } catch (err) {
    showToast(t("tidy.reopen-failed", { error: errorText(err) }));
  } finally {
    editModalReopenBtn.disabled = false;
    editModalReopenBtn.textContent = t("everyday.reopen");
  }
});

function onTierMoveBtnClick(btn) {
  const target = btn.dataset.target;
  editModalMoveBtn1.classList.remove("active");
  editModalMoveBtn2.classList.remove("active");
  btn.classList.add("active");
  _tierMovePending = target;
  editModalConfirmLabel.textContent = t("tidy.move-to-tier", { tier: tierLabel(target) });
  editModalConfirmStrip.classList.remove("hidden");
  // On a small screen the strip can appear below the fold of the modal — scroll
  // it into view so the user knows the tap registered and Move/Cancel are next.
  editModalConfirmStrip.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

async function handleTierMove(targetTier) {
  const file    = editModalTa.dataset.file;
  const section = editModalTa.dataset.section;
  const isDirty = editModalTa.value.trim() !== (editModalTa.dataset.originalContent || "").trim();

  editModalMoveBtn1.disabled = true;
  editModalMoveBtn2.disabled = true;
  editModalConfirmMove.disabled = true;
  editModalSave.disabled = true;
  editModalError.classList.remove("visible");

  try {
    if (isDirty) {
      const err = validateCompactEdit(editModalTa.value.trim(), section, null, /* allowHeaderChange */ true);
      if (err) {
        editModalTa.classList.add("compact-ta-error");
        editModalError.textContent = err;
        editModalError.classList.add("visible");
        return;
      }
      const tierMoveHash = editModalTa.dataset.openHash || "";
      const tierOccIdx = currentEditTarget?.occurrenceIndex;
      const saveRes = await api("/replaceSection", "POST", { filename: file, sectionTitle: section, compactedText: editModalTa.value.trim(), ...(tierMoveHash ? { sectionHash: tierMoveHash } : {}), ...(typeof tierOccIdx === "number" ? { occurrenceIndex: tierOccIdx } : {}) });
      const saveData = await saveRes.json();
      if (await handleConflict(saveRes, saveData, {
        container: editModal.querySelector(".edit-modal-inner") || editModal,
        onReload: async () => {
          try {
            const r = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}&section=${encodeURIComponent(section)}`, "GET");
            if (!r.ok) { editModalError.textContent = t("everyday.reload-failed"); editModalError.classList.add("visible"); return; }
            const fresh = await r.text();
            editModalTa.value = fresh;
            editModalTa.dataset.originalContent = fresh;
            editModalTa.dataset.openHash = await _sha256Hex(fresh);
            editModalTa.classList.remove("compact-ta-error");
            editModalError.classList.remove("visible");
          } catch (e) {
            editModalError.textContent = t("everyday.reload-failed-detail", { error: errorText(e) });
            editModalError.classList.add("visible");
          }
        },
      })) {
        editModalMoveBtn1.disabled = false;
        editModalMoveBtn2.disabled = false;
        editModalConfirmMove.disabled = false;
        editModalSave.disabled = false;
        return;
      }
      if (!saveData.ok) {
        editModalTa.classList.add("compact-ta-error");
        editModalError.textContent = saveData.error || t("tidy.save-before-move-failed");
        editModalError.classList.add("visible");
        return;
      }
      // Refresh openHash after save so the following tier-move passes the
      // hash of the just-saved content (worker normalizes CRLF + trims, so
      // we mirror that to compute the expected post-save hash).
      editModalTa.dataset.openHash = await _sha256Hex(editModalTa.value.replace(/\r\n/g, "\n").trim());
    }

    const currentTier = file.startsWith("deeparchive_") ? "cold" : file.startsWith("archive_") ? "archive" : "active";
    let moveOk = false, moveError = t("tidy.move-failed-short");
    let moveData = null;
    let moveRes = null;
    // sectionHash for optimistic concurrency on the source side. Always available
    // here because the edit modal sets openHash on open and refreshes it on save.
    const moveSectionHash = editModalTa.dataset.openHash || "";

    if (currentTier === "active" && targetTier === "archive") {
      moveRes = await api("/moveToArchive", "POST", { moves: [{ sourceFile: file, sectionTitle: section, ...(moveSectionHash ? { sectionHash: moveSectionHash } : {}) }] });
      moveData = await moveRes.json();
      moveOk = moveData.results?.[0]?.ok;
      moveError = moveData.results?.[0]?.error || moveError;
    } else if ((currentTier === "active" || currentTier === "archive") && targetTier === "cold") {
      moveRes = await api("/moveToDeep", "POST", { moves: [{ sourceFile: file, sectionTitle: section, ...(moveSectionHash ? { sectionHash: moveSectionHash } : {}) }] });
      moveData = await moveRes.json();
      moveOk = moveData.results?.[0]?.ok;
      moveError = moveData.results?.[0]?.error || moveError;
    } else if (currentTier === "archive" && targetTier === "active") {
      moveRes = await api("/restoreFromArchive", "POST", { filename: file, section, ...(moveSectionHash ? { sectionHash: moveSectionHash } : {}) });
      moveData = await moveRes.json();
      moveOk = moveData.ok;
      moveError = moveData.error || moveError;
    } else if (currentTier === "cold" && targetTier === "active") {
      moveRes = await api("/restoreFromDeep", "POST", { filename: file, section, toArchive: false, ...(moveSectionHash ? { sectionHash: moveSectionHash } : {}) });
      moveData = await moveRes.json();
      moveOk = moveData.ok;
      moveError = moveData.error || moveError;
    } else if (currentTier === "cold" && targetTier === "archive") {
      moveRes = await api("/restoreFromDeep", "POST", { filename: file, section, toArchive: true, ...(moveSectionHash ? { sectionHash: moveSectionHash } : {}) });
      moveData = await moveRes.json();
      moveOk = moveData.ok;
      moveError = moveData.error || moveError;
    } else {
      moveError = t("tidy.unsupported-move");
    }

    if (moveOk) {
      closeEditModal();
      appendMessage("system", t("tidy.moved-to-tier", { section, tier: tierLabel(targetTier) }));
    } else if (moveRes && moveData && await handleConflict(moveRes, moveData, {
      container: editModal.querySelector(".edit-modal-inner") || editModal,
      onReload: async () => {
        try {
          const r = await api(`/getMemoryFile?filename=${encodeURIComponent(file)}&section=${encodeURIComponent(section)}`, "GET");
          if (!r.ok) { editModalError.textContent = t("everyday.reload-failed"); editModalError.classList.add("visible"); return; }
          const fresh = await r.text();
          editModalTa.value = fresh;
          editModalTa.dataset.originalContent = fresh;
          editModalTa.dataset.openHash = await _sha256Hex(fresh);
          editModalTa.classList.remove("compact-ta-error");
          editModalError.classList.remove("visible");
        } catch (e) {
          editModalError.textContent = t("everyday.reload-failed-detail", { error: errorText(e) });
          editModalError.classList.add("visible");
        }
      },
    })) {
      // Conflict banner is shown; reload button is in user's hands. Don't surface
      // a duplicate inline error message.
    } else {
      editModalError.textContent = moveError;
      editModalError.classList.add("visible");
    }
  } catch (err) {
    editModalError.textContent = errorText(err) || t("tidy.move-failed-short");
    editModalError.classList.add("visible");
  } finally {
    editModalSave.disabled = false;
    resetTierButtons();
  }
}

editModalMoveBtn1.addEventListener("click", () => onTierMoveBtnClick(editModalMoveBtn1));
editModalMoveBtn2.addEventListener("click", () => onTierMoveBtnClick(editModalMoveBtn2));
editModalConfirmCancel.addEventListener("click", () => resetTierButtons());
editModalConfirmMove.addEventListener("click", () => {
  if (_tierMovePending) handleTierMove(_tierMovePending);
});

// ---- Conversation Mode ----
// ---- Conversation Mode Entry ----
// Short tap  (<800ms): open overlay + start listening immediately
// Long press (≥800ms): open overlay + journal mode idle ("Hold to record")
// Restored journal session (journalDictating): just open, no new cycle
// Re-entry while already in conv mode: un-minimize only
//
// The overlay does NOT open at pointerdown — opening early causes users to
// see the overlay and release before 800ms, making journal mode unreachable.
// The AudioContext IS created at pointerdown (iOS needs the gesture context).
let convBtnJournalTimer = null;

convBtn.addEventListener("pointerdown", e => {
  if (!VOICE_LOGIC_OK) { e.preventDefault(); showToast(t("voice.reload-needed")); return; }
  if (!hasSpeechRecognition() && !useWhisper()) return;
  e.preventDefault();
  try { convBtn.setPointerCapture(e.pointerId); } catch {}

  if (convMode) {
    // Re-entry — just un-minimize; no timer needed
    convOverlay.classList.remove("hidden");
    convOverlay.classList.remove("conv-overlay--minimized");
    return;
  }

  // Create/bless AudioContext NOW in the gesture — iOS requires this even
  // though the overlay doesn't open until pointerup or the 800ms timer.
  if (!thinkingAudioCtx || thinkingAudioCtx.state === 'closed') {
    try { thinkingAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  }
  if (thinkingAudioCtx && thinkingAudioCtx.state === 'suspended') {
    thinkingAudioCtx.resume().catch(() => {});
  }

  // On iOS: pre-acquire the mic stream right now, in this gesture (pointerdown).
  // iOS Safari does NOT reliably trigger the permission dialog from pointerup,
  // so the first getUserMedia call must happen here. The stream is stored in
  // _iosMicPreAcquire and consumed by startWhisperPTT() on pointerup.
  if (isIOS() && !convMode) {
    _iosMicPreAcquire = navigator.mediaDevices.getUserMedia({ audio: true });
    _iosMicPreAcquire.then(s => {
      // If resolved before startWhisperPTT runs, pre-set whisperStream so the
      // activeTracks check finds it and skips the second getUserMedia call.
      if (!whisperStream) {
        whisperStream = s;
        s.getTracks().forEach(t => {
          t.enabled = false; // paused until startWhisperPTT enables it
          t.onended = () => { if (whisperStream === s) whisperStream = null; };
        });
      } else {
        s.getTracks().forEach(t => t.stop()); // already have a stream; discard
      }
    }).catch(() => {});
  }

  convBtnJournalTimer = setTimeout(() => {
    convBtnJournalTimer = null;
    // Long press confirmed — open and go straight to journal idle.
    // enterConvMode() can decline to open (no speech support, or the one-time
    // Auto-voice privacy notice), so journal mode must not engage unless it did.
    enterConvMode();
    if (convMode && !journalDictating) setJournalMode(true);
  }, 800);
});

convBtn.addEventListener("pointerup", e => {
  e.preventDefault();
  if (convMode && !convBtnJournalTimer) return; // re-entry or long press already handled
  if (!convBtnJournalTimer) return; // nothing pending

  // Short tap — cancel journal timer, open overlay and start listening
  clearTimeout(convBtnJournalTimer);
  convBtnJournalTimer = null;

  if (document.activeElement && document.activeElement.blur) {
    try { document.activeElement.blur(); } catch {}
  }
  // Re-bless on pointerup — most trusted activation gesture on iOS
  if (thinkingAudioCtx && thinkingAudioCtx.state !== "running") {
    thinkingAudioCtx.resume().catch(() => {});
  }
  enterConvMode();
  if (!journalDictating) {
    if (useWhisper()) { orbPttActive = true; startWhisperPTT(); }
    else convListen();
  }
});

convBtn.addEventListener("pointercancel", () => {
  // pointercancel: overlay was never opened, so cancel timer and release pre-acquired stream
  if (convBtnJournalTimer) { clearTimeout(convBtnJournalTimer); convBtnJournalTimer = null; }
  const preAcquire = _iosMicPreAcquire;
  _iosMicPreAcquire = null;
  if (preAcquire) {
    preAcquire.then(s => {
      if (s && whisperStream === s && !convMode) { s.getTracks().forEach(t => t.stop()); whisperStream = null; }
    }).catch(() => {});
  }
});

convBtn.addEventListener("contextmenu", e => e.preventDefault());

// Keyboard accessibility — Tab+Enter/Space
convBtn.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  if (!convMode) {
    enterConvMode();
    if (!convMode) return;
    if (!journalDictating) {
      if (useWhisper()) { orbPttActive = true; startWhisperPTT(); }
      else convListen();
    }
  }
});
convExit.addEventListener("click", () => {
  if (journalDictating && journalChunks.length > 0) confirmJournalExit();
  else exitConvMode();
});
convResetCtxBtn.addEventListener("click", () => {
  resetContext(true);
  showToast(t("toast.context-reset"));
  _transferCheckOnExit = true; // the card can't show over voice mode: offer it on the way out
});
convMuteBtn.addEventListener("click", toggleMute);

function enterConvMode() {
  if (!VOICE_LOGIC_OK) { showToast(t("voice.reload-needed")); return; }
  if (!hasSpeechRecognition() && !useWhisper()) return;
  // First Auto-mode voice session: let the user choose where their audio goes
  // before any is captured. Returns true only when it took over this attempt.
  if (maybeShowVoicePrivacyNotice()) return;
  vdbgReset();
  // Create the session AudioContext HERE, inside a real user-gesture handler.
  // iOS only unlocks AudioContexts created during user activation — gestures
  // that happen later (orb pointerdown, toggleMute) re-bless the same context.
  if (!thinkingAudioCtx || thinkingAudioCtx.state === 'closed') {
    try { thinkingAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  }
  if (thinkingAudioCtx && thinkingAudioCtx.state === 'suspended') {
    thinkingAudioCtx.resume().catch(() => {});
  }
  if (typeof navigator !== 'undefined' && navigator.audioSession) {
    try { navigator.audioSession.type = 'playback'; } catch {}
  }
  convMode = true;
  acquireConvWakeLock();
  convMuted = false;
  _convChimePlayed = false; // fresh session — first listen will chime once
  convMuteBtn.classList.remove("muted");
  convMuteBtn.setAttribute("aria-pressed", "false");
  convMuteBtn.textContent = "🎤";
  convDiscardBtn.classList.add("invisible");
  convOverlay.classList.remove("hidden");
  if (journalDictating) {
    // Restored session — re-apply journal UI
    convContent.classList.add("journal-mode");
    journalChunkListEl.classList.remove("hidden");
    journalBadge.classList.add("visible");
    convFinishBtn.classList.remove("invisible");
    convFinishBtn.disabled = journalChunks.length === 0;
    convMuteBtn.classList.add("invisible");
    convDiscardBtn.classList.remove("invisible");
    convDiscardBtn.disabled = journalChunks.length === 0;
    renderChunkList();
    setConvState("paused");
    convLabel.textContent = journalChunks.length === 0
      ? t("conv.label.hold-to-record")
      : t("conv.label.chunks-ready");
  } else {
    setConvState("idle");
    if (useWhisper()) convLabel.textContent = t("conv.label.idle");
  }
}

function clearAutoSend() {
  // no-op — kept for call-site symmetry
}

function exitConvMode() {
  clearAutoSend();
  releaseConvWakeLock();
  whisperStreamStale = false;
  // iOS: hand the audio session back (silent switch, other apps' audio).
  if (isIOS() && navigator.audioSession) { try { navigator.audioSession.type = "auto"; } catch {} }
  if (convChatAbort)  { convChatAbort.abort();  convChatAbort  = null; }
  if (convSpeakAbort) { convSpeakAbort.abort(); convSpeakAbort = null; }
  currentTranscription = {};
  speakToken = {};
  whisperStartToken = {};
  clearTapToHear();
  // Cancel in-flight /transcribe fetch so token billing stops on exit.
  if (whisperTranscribeAbort) {
    try { whisperTranscribeAbort.abort(); } catch {}
    whisperTranscribeAbort = null;
  }
  convMode = false;
  convMuted = false;
  _convChimePlayed = false; // defensive: re-arm the activation chime for the next session
  journalDictating = false;
  journalChunks = [];
  noSpeechCount = 0;
  stopThinkingSound();
  if (thinkingAudioCtx) { try { thinkingAudioCtx.close(); } catch {} thinkingAudioCtx = null; }
  stopConvAudio();
  stopConvRecognition();
  orbPttActive = false;
  if (orbPressTimer)       { clearTimeout(orbPressTimer);       orbPressTimer       = null; }
  if (orbJournalTimer)    { clearTimeout(orbJournalTimer);    orbJournalTimer     = null; }
  if (_streamIdleTimer)   { clearTimeout(_streamIdleTimer);   _streamIdleTimer    = null; }
  if (convBtnJournalTimer){ clearTimeout(convBtnJournalTimer); convBtnJournalTimer = null; }
  stopSilenceDetection(true); // recorder is being torn down — close the AudioContext
  if (whisperRecorder) {
    try { whisperRecorder.stop(); } catch {}
    whisperRecorder = null; whisperChunks = [];
  }
  if (whisperStream) {
    try { whisperStream.getTracks().forEach(t => t.stop()); } catch {}
    whisperStream = null;
  }
  convOverlay.classList.remove("conv-overlay--minimized");
  convOverlay.style.height = "";
  convContent.classList.remove("journal-mode");
  journalChunkListEl.classList.add("hidden");
  journalChunkListEl.innerHTML = "";
  journalExitDialog.classList.add("hidden");
  journalBadge.classList.remove("visible");
  convDiscardBtn.disabled = true;
  convDiscardBtn.classList.add("invisible");
  convFinishBtn.classList.add("invisible");
  convMuteBtn.classList.remove("invisible");
  convOverlay.classList.add("hidden");
  setConvState("idle");
  if (tokenSaverEnabled()) resetContext();
  // Only after ↺ in voice mode — an unconditional check here would add a
  // request to every voice-mode exit.
  if (_transferCheckOnExit) { _transferCheckOnExit = false; checkPendingTransfer(); }
}

function confirmJournalExit() {
  stopConvRecognition();
  stopConvAudio();
  setConvState("paused");
  const n = journalChunks.length;
  document.querySelector(".journal-exit-msg").textContent = n === 0
    ? t("conv.exit-msg-default")
    : n === 1
    ? t("conv.exit-msg-one")
    : t("conv.exit-msg-many", { n });
  journalExitDialog.classList.remove("hidden");
}

document.getElementById("journal-exit-cancel").addEventListener("click", () => {
  journalExitDialog.classList.add("hidden");
  if (convMode && journalDictating) {
    setConvState("paused");
    convLabel.textContent = journalChunks.length === 0
      ? t("conv.label.hold-to-record")
      : journalChunks.length === 1
      ? t("conv.chunks-resume-one")
      : t("conv.chunks-resume-many", { n: journalChunks.length });
  } else if (convMode) {
    convListen();
  }
});

document.getElementById("journal-exit-confirm").addEventListener("click", () => {
  journalExitDialog.classList.add("hidden");
  clearJournalDraft();
  exitConvMode();
});

function saveJournalDraft() {
  if (!journalDictating || !journalChunks.length) return;
  try {
    sessionStorage.setItem(JOURNAL_DRAFT_KEY, JSON.stringify({ chunks: journalChunks.slice(), savedAt: Date.now() }));
  } catch { /* quota — ignore */ }
}

function clearJournalDraft() {
  sessionStorage.removeItem(JOURNAL_DRAFT_KEY);
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    if (journalDictating) saveJournalDraft();
    // Journal mode is excluded since the draft was saved above.
    if (convMode && !journalDictating) pauseForScreenOff();
  } else if (convMode) {
    acquireConvWakeLock(); // the browser dropped it while the page was hidden
  } else {
    checkPendingTransfer();
    checkNewVersion();
  }
});

// Screen off (timeout or power button) or app backgrounded, in any phase
// (v1.9.12). Before, only a sentence being recorded was stopped: a reply
// arriving with the screen off went into an audio player the phone had put to
// sleep, then listening restarted with the screen off, and Android kept the
// mic, and with it the call-style audio routing, open through the lock. Now:
// stop everything, release the mic, put the iPhone back on the loudspeaker
// and drop the audio player. One tap on the orb starts over with a fresh mic
// and a fresh player, both made inside that tap.
function pauseForScreenOff() {
  hardStopConv();
  clearTimeout(_streamIdleTimer); _streamIdleTimer = null;
  releaseWhisperMic();
  whisperStreamStale = false;
  if (isIOS() && navigator.audioSession) { try { navigator.audioSession.type = "playback"; } catch {} }
  if (thinkingAudioCtx) { try { thinkingAudioCtx.close(); } catch {} thinkingAudioCtx = null; }
}

// Mute means nothing more goes out until unmute (v1.9.3). The decision is
// VoiceLogic.muteActions(): Auto stops the recogniser (no audio to the browser's
// speech service, no restart beeps; convListen() refuses to start one while
// muted); Whisper gates the track, and a sentence still being transcribed is
// cancelled. A reply already sent to Claude still plays — tapping the orb stops it.
// See docs/conv-mode-requirements.md Rule 1.
function toggleMute() {
  convMuted = !convMuted;
  convMuteBtn.classList.toggle("muted", convMuted);
  convMuteBtn.setAttribute("aria-pressed", String(convMuted));
  // Re-bless the session AudioContext on every user gesture (iOS policy)
  if (thinkingAudioCtx && thinkingAudioCtx.state !== 'running') {
    thinkingAudioCtx.resume().catch(() => {});
  }
  if (journalDictating) return; // mute is hidden in journal mode
  const actions = VoiceLogic.muteActions({
    mode: useWhisper() ? "whisper" : "auto",
    phase: convState,
    muted: convMuted,
    transcribing: whisperTranscribeAbort !== null,
    hasRecorder: whisperRecorder !== null,
    hasStream: whisperStream !== null,
    releaseWhileMuted: isIOS(),
  });
  // Synchronous on purpose: resumeListening must reach getUserMedia inside
  // this tap, or iOS refuses the mic.
  let cancelled = false;
  for (const a of actions) {
    if (a === "gateTrack") whisperStream.getTracks().forEach(t => { t.enabled = !convMuted; });
    else if (a === "restartRecorder") restartWhisperRecorder();
    else if (a === "cancelTranscription") {
      try { whisperTranscribeAbort.abort(); } catch {}
      whisperTranscribeAbort = null;
      currentTranscription = {};
      cancelled = true;
    }
    else if (a === "resumeListening") { orbPttActive = true; startWhisperPTT(); }
    else if (a === "stopRecognizer") {
      convRecognizerToken = {};
      stopConvRecognition();
      if (convTranscriptEl.textContent.trim()) cancelled = true; // half-heard words are dropped: say so
    }
    else if (a === "startRecognizer") convListen();
    else if (a === "releaseMic") releaseWhisperMic();
    else if (a === "waitMuted") setConvState("listening");
  }
  if (cancelled) convTranscriptEl.textContent = t("conv.transcript.muted-not-sent");
  renderConvState();
}

// Orb interaction — PTT in journal mode, tap elsewhere
let orbPressTimer       = null;
let orbJournalTimer     = null;
let _streamIdleTimer    = null;
let orbPttActive        = false;
let orbPttHoldStart     = 0;
let orbPressedFromState = null;        // state at pointerdown — drives tap vs hard-stop in handleOrbTap (auto mode only; Whisper mode never calls handleOrbTap)
let whisperRecorder     = null;
let whisperStream       = null;   // persistent mic stream — held open across turns to avoid per-turn getUserMedia latency
let whisperChunks       = [];
let _iosMicPreAcquire   = null;   // Promise<MediaStream> — pre-acquired at pointerdown on iOS (pointerup is not trusted for getUserMedia)
let currentTranscription = {};         // replaced to cancel any in-flight handleWhisperResult
let convChatAbort  = null;             // AbortController for in-flight /chat fetch
let convSpeakAbort = null;             // AbortController for in-flight /speak fetch

// Hard stop: cancel everything in conv mode → paused state
function hardStopConv() {
  if (convChatAbort)  { convChatAbort.abort();  convChatAbort  = null; }
  if (convSpeakAbort) { convSpeakAbort.abort(); convSpeakAbort = null; }
  if (whisperTranscribeAbort) {
    try { whisperTranscribeAbort.abort(); } catch {}
    whisperTranscribeAbort = null;
  }
  currentTranscription = {};
  speakToken = {};
  whisperStartToken = {};
  clearTapToHear();
  convRecognizerToken = {};  // invalidate any pending onend/onerror so recognition doesn't auto-restart
  if (orbPressTimer)   { clearTimeout(orbPressTimer);   orbPressTimer   = null; }
  if (orbJournalTimer) { clearTimeout(orbJournalTimer); orbJournalTimer = null; }
  orbPttActive = false;
  stopThinkingSound();
  stopConvAudio();
  stopConvRecognition();
  stopSilenceDetection(true); // recorder is being torn down — close the AudioContext
  if (whisperRecorder) {
    // Keep whisperStream alive — user is pausing, not exiting; stream released in exitConvMode
    try { whisperRecorder.stop(); } catch {}
    whisperRecorder = null; whisperChunks = [];
  }
  // Release the mic after 60s in paused state — keeps recording indicator from
  // staying lit indefinitely. startWhisperPTT will re-acquire if needed.
  clearTimeout(_streamIdleTimer);
  _streamIdleTimer = setTimeout(() => {
    if (convState === "paused" && whisperStream && !whisperRecorder) {
      try { whisperStream.getTracks().forEach(t => t.stop()); } catch {}
      whisperStream = null;
    }
  }, 60000);
  setConvState("paused");
}

convOrb.addEventListener("pointerdown", e => {
  e.preventDefault();
  convOrb.setPointerCapture(e.pointerId);
  orbPttHoldStart = Date.now();
  // Re-bless session AudioContext on every orb tap (iOS may have suspended it
  // during the mic-teardown between turns). After the screen was off there is
  // none: make a fresh one here, inside the tap.
  if (!thinkingAudioCtx || thinkingAudioCtx.state === 'closed') {
    try { thinkingAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  } else if (thinkingAudioCtx.state !== 'running') {
    thinkingAudioCtx.resume().catch(() => {});
  }
  if (useWhisper()) {
    if (journalDictating) {
      // Journal PTT — start recording on hold
      orbPttActive = true;
      startWhisperPTT();
      return;
    }
    // Any active state → hard stop → paused; start journal timer in case user holds
    if (convState !== "idle" && convState !== "paused") {
      hardStopConv();
      orbJournalTimer = setTimeout(async () => {
        orbJournalTimer = null;
        hardStopConv();
        setJournalMode(true);
        orbPttActive = true;
        await startWhisperPTT();
      }, 800);
      return;
    }
    // Paused/idle → start active listening + 800ms journal timer
    hardStopConv(); // belt & suspenders clean slate
    orbPttActive = true;
    startWhisperPTT();
    orbJournalTimer = setTimeout(async () => {
      orbJournalTimer = null;
      hardStopConv(); // discard the chat recording, stop everything
      setJournalMode(true);
      orbPttActive = true;
      await startWhisperPTT();
    }, 800);
    return;
  }
  if (journalDictating) {
    // PTT — start recording after short threshold to avoid accidental taps
    orbPressTimer = setTimeout(() => {
      orbPressTimer = null;
      orbPttActive = true;
      convPttListen();
    }, 200);
  } else {
    // Auto mode — capture state now; hard stop any active state immediately
    orbPressedFromState = convState;
    if (convState !== "idle" && convState !== "paused") hardStopConv();
    // 800ms timer for journal entry
    orbPressTimer = setTimeout(() => {
      orbPressTimer = null;
      hardStopConv(); // ensure clean slate
      setJournalMode(true);
      orbPttActive = true;
      convPttListen();
    }, 800);
  }
});

convOrb.addEventListener("pointerup", e => {
  e.preventDefault();
  if (useWhisper()) {
    if (journalDictating) {
      // Journal PTT — stop recording on release, process as chunk
      if (orbPttActive) {
        orbPttActive = false;
        if (whisperRecorder) stopWhisperRecorder().then(handleWhisperResult);
      }
      return;
    }
    // Chat mode — release before 800ms: cancel journal timer, silence detection keeps running
    if (orbJournalTimer) { clearTimeout(orbJournalTimer); orbJournalTimer = null; }
    return;
  }
  if (journalDictating) {
    if (orbPressTimer) {
      // Released before 200ms threshold — too short, ignore
      clearTimeout(orbPressTimer);
      orbPressTimer = null;
      return;
    }
    if (orbPttActive) {
      orbPttActive = false;
      if (pttRecognition) {
        convPttStop(); // triggers onend → processPttChunk
      } else {
        processPttChunk(); // recognition already stopped mid-hold
      }
    }
  } else {
    // Auto mode — short press = tap
    if (orbPressTimer) {
      clearTimeout(orbPressTimer);
      orbPressTimer = null;
      handleOrbTap();
    }
  }
});

// pointerleave removed — setPointerCapture guarantees pointerup fires even when finger drifts;
// pointerleave was firing spuriously on Android Chrome and causing mid-hold exits.

convOrb.addEventListener("contextmenu", e => e.preventDefault());

convOrb.addEventListener("pointercancel", e => {
  // Android fires pointercancel after long holds despite setPointerCapture/touch-action:none.
  if (journalDictating && orbPttActive) {
    if (useWhisper()) {
      // Whisper: treat cancel as release — stop recorder and process chunk
      orbPttActive = false;
      if (whisperRecorder) stopWhisperRecorder().then(handleWhisperResult);
    }
    // Auto mode: cancel does NOT mean the user released — keep orbPttActive true so the
    // recognition restart loop continues uninterrupted. Chunk commits on next orb tap.
    return;
  }
  hardStopConv();
});

function handleOrbTap() {
  if (journalDictating) return;
  const wasActive = orbPressedFromState && orbPressedFromState !== "idle" && orbPressedFromState !== "paused";
  orbPressedFromState = null;
  if (wasActive) {
    // Was in active state — hard stop already fired on pointerdown, stay paused
    return;
  }
  // Was paused/idle — start listening (while muted, convListen() waits muted and starts no recogniser)
  convListen();
}

let thinkingAudioCtx = null;
let thinkingNodes = null;

function startThinkingSound() {
  try {
    // Reuse the session context created in enterConvMode() — never create a new
    // one here, which would be outside a user gesture and would leak on iOS.
    if (!thinkingAudioCtx || thinkingAudioCtx.state === 'closed') {
      thinkingAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    thinkingNodes = { ctx: thinkingAudioCtx, stopped: false };
    // Playful repeating three-note chime: C5, E5, G5
    const notes = [523.25, 659.25, 783.99];
    let step = 0;
    function playChime() {
      if (thinkingNodes?.stopped) return;
      const ctx = thinkingAudioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[step % notes.length], now);
      env.gain.setValueAtTime(0, now);
      env.gain.linearRampToValueAtTime(0.12, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
      step++;
      thinkingNodes.timer = setTimeout(playChime, 480);
    }
    playChime();
  } catch {}
}

function stopThinkingSound() {
  if (!thinkingNodes) return;
  try {
    clearTimeout(thinkingNodes.timer);
    thinkingNodes.stopped = true;
    // Don't close thinkingAudioCtx here — speakText() reuses it on iOS so the
    // gesture-unlocked context stays live through the full think→speak cycle.
    // Closed in exitConvMode() instead.
  } catch {}
  thinkingNodes = null;
}

// Orb class and label for the current state, with no other side effects —
// toggleMute uses this so muting while thinking doesn't restart the chime.
function renderConvState() {
  convOrb.className = VoiceLogic.orbClassFor({ phase: convState, journal: journalDictating, muted: convMuted });
  convLabel.classList.remove("conv-label--starting");
  const labelKey = VoiceLogic.convLabelKeyFor({ phase: convState, journal: journalDictating, muted: convMuted, chunks: journalChunks.length });
  convLabel.textContent = labelKey ? t(labelKey) : "";
}

function setConvState(state) {
  convState = state;
  renderConvState();
  // Note: transcript is NOT wiped on every transition. It's wiped only when a
  // fresh listening cycle begins (top of convListen and startWhisperPTT) so the
  // user can see "what was heard" persist through thinking → speaking → next listen.
  if (state === "thinking") startThinkingSound();
  else stopThinkingSound();
}

// Mic-on chime — short ascending tone played ONCE per conv-mode session
// when the first active listening starts. Subsequent listening cycles within
// the same conv-mode session don't re-chime (per Siri/Google Assistant
// pattern; chime fatigue kills the feature otherwise). Reset on enter/exit.
let _convChimePlayed = false;
function playListenChime() {
  // Short-lived AudioContext (open → beep → close in onended) avoids any
  // iOS Safari simultaneous-context cap proximity. ~200ms total lifetime.
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    // Ascending sine A4 → C#5: bright, friendly, "ready"
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(554.37, now + 0.12);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
    osc.onended = () => { try { ctx.close(); } catch {} };
  } catch {}
}

function setJournalMode(on) {
  journalDictating = on;
  journalBadge.classList.toggle("visible", on);
  convFinishBtn.classList.toggle("invisible", !on);
  convMuteBtn.classList.toggle("invisible", on);
  convContent.classList.toggle("journal-mode", on);
  journalChunkListEl.classList.toggle("hidden", !on);
  // Wipe the conv-mode transcript on entry — otherwise leftover text from the
  // previous chat turn bleeds through under the journal chunk editor.
  if (on) convTranscriptEl.textContent = "";
  if (on) {
    // Mute is a conv-mode concept — journal is its own thing. Reset mute on
    // journal entry so the user starts each journal session clean.
    convMuted = false;
    convMuteBtn.classList.remove("muted");
    convMuteBtn.setAttribute("aria-pressed", "false");
    journalChunks = [];
    journalChunkListEl.innerHTML = "";
    convFinishBtn.disabled = true;
    convRecognizerToken = {}; // invalidate any pending convListen onerror/onend callbacks
    stopConvRecognition();
    convDiscardBtn.classList.remove("invisible");
    convDiscardBtn.disabled = true;
    setConvState("paused");
    convLabel.textContent = t("conv.label.hold-to-record");
  } else {
    journalChunks = [];
    journalChunkListEl.innerHTML = "";
    convDiscardBtn.classList.add("invisible");
    convOverlay.style.height = "";
  }
  updateJournalChunkCount();
}

function updateJournalChunkCount() {
  if (journalDictating) {
    convFinishBtn.disabled = journalChunks.length === 0;
  }
}

function fireStillThere() {
  convLabel.textContent = t("everyday.still-there");
  sendMessage("still there?", true);
}

// Listen again in whichever input mode is active. The write-proposal paths
// used to call convListen() directly, which started the Auto recogniser even
// in Whisper mode (and on iPhone, which is always Whisper).
function resumeConvListening() {
  speakToken = {}; // a new listen claims the turn: a reply still finishing must not set idle over it
  clearTapToHear();
  if (useWhisper()) {
    // iPhone, muted: wait without a mic (no indicator); unmute opens it in the tap.
    if (isIOS() && convMuted && !journalDictating) { setConvState("listening"); return; }
    orbPttActive = true; startWhisperPTT();
  }
  else convListen();
}

// iPhone mute: drop the utterance and release the mic entirely.
function releaseWhisperMic() {
  stopSilenceDetection(true);
  if (whisperRecorder) {
    const r = whisperRecorder;
    r.ondataavailable = null; r.onstop = null; // never transcribe what was said while muting
    try { r.stop(); } catch {}
    whisperRecorder = null; whisperChunks = [];
  }
  if (whisperStream) { try { whisperStream.getTracks().forEach(t => t.stop()); } catch {} whisperStream = null; }
  orbPttActive = false;
}

function convListen() {
  if (!convMode) return;
  stopConvRecognition();
  convDiscardBtn.disabled = true;
  noSpeechCount = 0;
  const myToken = convRecognizerToken = {};
  // Mute means nothing more goes out: never start a recogniser while muted
  // (no audio to the speech service, no restart beeps). Unmute restarts it.
  if (convMuted && !journalDictating) { setConvState("listening"); return; }

  // Fresh listening cycle — wipe the previous "what was heard" text so the
  // new utterance starts on a blank canvas.
  convTranscriptEl.textContent = "";

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  convRecognition = new SR();
  convRecognition.lang = "en-US";
  // interimResults stays FALSE. Setting it to true caused Chrome (especially
  // Android) to end the recognition session mid-utterance after the first
  // confident segment, which orphaned pending finals waiting on the debounce
  // timer — recognition.onend → convListen() restart → gen bumped → old
  // timer's dispatch fails its gen check → the user's text vanished and no
  // /chat fired. Mute confirmation comes from the amplified mute button
  // styling + the mic-on chime, not from live interim transcript display.
  convRecognition.interimResults = false;
  convRecognition.continuous = true;
  if (voiceDebugOn()) {
    // Diagnostics must never break voice: any failure here is ignored.
    try {
      const evs = [];
      const note = ev => { evs.push(ev); vdbg("rec", evs.slice(-7).join(" → ")); };
      note("new");
      ["start", "audiostart", "soundstart", "speechstart", "speechend", "result", "nomatch", "audioend", "end"].forEach(n => convRecognition.addEventListener(n, () => note(n)));
      convRecognition.addEventListener("error", e => note(`error:${e && e.error}`));
    } catch {}
  }

  setConvState("listening");

  // Chime once per conv-mode session on the first active listen — confirms
  // the mic is open. Subsequent cycles in the same session don't re-chime.
  if (!_convChimePlayed && !journalDictating) {
    _convChimePlayed = true;
    playListenChime();
  }

  // Auto-mode dispatch design (with interimResults=true):
  //
  // Chrome's recognition engine finalizes segments at confidence boundaries —
  // "tell me" can get stamped isFinal at the natural pause before "about cohen"
  // even though the user is mid-thought. Sending immediately on first final
  // truncates real utterances. Whisper mode gets around this with a 1500ms
  // silence detector; auto mode never had an equivalent.
  //
  // Solution: accumulate finals in `pending` and debounce the dispatch.
  // Each new final resets a 700ms timer; only when 700ms elapses with no new
  // finals do we send the joined text. This gives Chrome's "eager finalize"
  // behavior room to be wrong (subsequent finals append seamlessly) while
  // still feeling responsive on short utterances.
  //
  // The `dispatched` latch (inside VoiceLogic.createPendingFinals) protects
  // against post-stop() queue drains (the "how" + "how old is Nadia"
  // double-dispatch bug); once we send, any further finals from this
  // recognition object are ignored.
  const pending = VoiceLogic.createPendingFinals();
  let pendingTimer = null;
  // 700ms is the empirical sweet spot: long enough to bridge typical
  // mid-sentence pauses ("tell me [pause] about cohen"), short enough that
  // a single-word answer ("yes", "save it") doesn't feel sluggish. Whisper
  // mode uses 900ms silence detection; we run faster here because Auto
  // already has the browser's per-segment finalization doing some of the work.
  const SEND_DEBOUNCE_MS = 700;

  const dispatchPending = () => {
    pendingTimer = null;
    if (!convMode || convRecognizerToken !== myToken) return;
    const r = pending.onTimer(convMuted);
    if (r.action !== "dispatch") return;
    convTranscriptEl.textContent = r.text;
    stopConvRecognition();
    setConvState("thinking");
    sendMessage(r.text, true);
  };

  convRecognition.onresult = e => {
    if (!convMode || convRecognizerToken !== myToken || pending.dispatched) return;
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (!e.results[i].isFinal) continue;
      pending.add(e.results[i][0].transcript, convMuted); // mute gate — drop finals while muted
    }
    if (!pending.size) return;
    // Update display with the running merged text and restart the debounce timer.
    convTranscriptEl.textContent = pending.merged();
    if (pendingTimer) clearTimeout(pendingTimer);
    pendingTimer = setTimeout(dispatchPending, SEND_DEBOUNCE_MS);
  };

  convDiscardBtn.onclick = () => {
    if (journalDictating) return;
    clearAutoSend();
    convTranscriptEl.textContent = "";
    convLabel.textContent = t("conv.label.discarded");
    setTimeout(() => { if (convMode) resumeConvListening(); }, 800);
  };

  convRecognition.onend = () => {
    if (!convMode || convRecognizerToken !== myToken) return;
    // If recognition ended while we have queued finals waiting on the debounce
    // timer, dispatch them now. Without this, the convListen() restart below
    // would replace the recogniser token and the old timer's dispatch would fail its
    // token check, silently losing the user's speech. Defense in depth even
    // with interimResults=false (the previous trigger of mid-utterance ends).
    if (pending.shouldFlushOnEnd(convMuted)) {
      if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
      dispatchPending();
      return;
    }
    // Unexpected end (browser timeout ~60s, network drop) — restart
    if (convState === "listening") convListen();
  };

  convRecognition.onerror = e => {
    if (!convMode || convRecognizerToken !== myToken) return;
    if (e.error === "no-speech") {
      if (journalDictating) {
        noSpeechCount++;
        if (noSpeechCount >= 3) { noSpeechCount = 0; fireStillThere(); return; }
      }
      convListen();
    } else {
      setConvState("idle");
    }
  };

  convRecognition.start();
}

function pttPreview(text, max = 180) {
  if (!text) return "";
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

function setPttText(text) {
  convTranscriptEl.textContent = text;
  requestAnimationFrame(() => { convTranscriptEl.scrollTop = convTranscriptEl.scrollHeight; });
}

// ---- Journal chunk pill list ----
function renderChunkList() {
  journalChunkListEl.innerHTML = "";
  journalChunks.forEach((text, idx) => {
    const pill = document.createElement("div");
    pill.className = "journal-chunk-pill";
    pill.dataset.idx = String(idx);

    const num = document.createElement("span");
    num.className = "journal-chunk-pill-num";
    num.textContent = idx + 1;

    const textEl = document.createElement("span");
    textEl.className = "journal-chunk-pill-text";
    textEl.textContent = text;

    // Per-pill delete (✕). Lets the user remove any chunk directly, not just
    // the last one via the global discard button. Picks current journalChunks
    // index from the pill's dataset.idx at click time (so it stays correct
    // even if a render happens between click and handler).
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "journal-chunk-pill-del";
    delBtn.setAttribute("aria-label", t("tooltip.delete-chunk"));
    delBtn.title = t("tooltip.delete-chunk");
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation(); // don't trigger pill click (which would open edit)
      const i = parseInt(pill.dataset.idx, 10);
      if (Number.isNaN(i) || i < 0 || i >= journalChunks.length) return;
      journalChunks.splice(i, 1);
      renderChunkList();
      updateJournalChunkCount();
      saveJournalDraft();
      convDiscardBtn.disabled = journalChunks.length === 0;
      convLabel.textContent = journalChunks.length === 0
        ? t("conv.label.hold-to-record")
        : t("conv.label.chunks-ready");
    });

    pill.append(num, textEl, delBtn);
    pill.addEventListener("click", () => {
      if (orbPttActive) return;
      // Tap-to-select pattern: first tap on a pill selects it (highlights),
      // second tap on the *selected* pill opens the edit textarea. This
      // mirrors macOS Finder / iOS Photos and prevents the accidental
      // "I touched a pill and now I'm editing" frustration. The discard
      // button becomes context-aware against the selected pill — see the
      // convDiscardBtn handler below.
      if (pill.classList.contains("editing")) return; // already editing — clicks fall to textarea
      if (pill.classList.contains("selected")) {
        openPillEdit(pill, idx);
        return;
      }
      // Deselect any other pill, select this one
      journalChunkListEl.querySelectorAll(".journal-chunk-pill.selected").forEach(p => p.classList.remove("selected"));
      pill.classList.add("selected");
    });
    journalChunkListEl.appendChild(pill);
  });
  requestAnimationFrame(() => { journalChunkListEl.scrollTop = journalChunkListEl.scrollHeight; });
}

function openPillEdit(pill, idx) {
  // Commit any other open edit first
  const openPill = journalChunkListEl.querySelector(".journal-chunk-pill.editing");
  if (openPill && openPill !== pill) commitPillEdit(openPill);
  if (pill.classList.contains("editing")) return;

  const textEl = pill.querySelector(".journal-chunk-pill-text");
  const originalText = journalChunks[idx];

  pill.classList.add("editing");
  textEl.style.display = "none";

  const ta = document.createElement("textarea");
  ta.className = "journal-chunk-pill-ta";
  ta.value = originalText;
  const words = originalText.split(/\s+/).length;
  ta.rows = words > 30 ? 4 : words > 15 ? 3 : 2;

  pill.appendChild(ta);
  ta.addEventListener("blur", () => commitPillEdit(pill));
  ta.focus();
  ta.setSelectionRange(ta.value.length, ta.value.length);
}

function commitPillEdit(pill) {
  if (!pill.classList.contains("editing")) return;
  // Guard: if this pill was detached from the list (e.g., the user discarded
  // or deleted while editing, causing renderChunkList to wipe innerHTML),
  // its dataset.idx is stale and journalChunks[idx] may no longer correspond
  // to this pill's intended chunk. Bail out — the textarea's blur fired on
  // an orphan and any "commit" here would corrupt data (resurrect deleted
  // chunks, overwrite the wrong index, etc.).
  if (!journalChunkListEl.contains(pill)) {
    pill.classList.remove("editing");
    return;
  }
  const idx = parseInt(pill.dataset.idx, 10);
  const ta = pill.querySelector(".journal-chunk-pill-ta");
  const textEl = pill.querySelector(".journal-chunk-pill-text");
  if (ta) {
    const newText = ta.value.trim();
    // Restore original if cleared — no silent deletes via backspace
    journalChunks[idx] = newText || journalChunks[idx];
    textEl.textContent = journalChunks[idx];
    ta.remove();
  }
  textEl.style.display = "";
  pill.classList.remove("editing");
  saveJournalDraft();
}

// Android keyboard: keep controls visible above keyboard when editing a pill
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    if (journalDictating) {
      convOverlay.style.height = `${window.visualViewport.height}px`;
    }
  });
}

// PTT journal recording — hold orb to capture, release to stop
// Android Chrome has a mic buffer echo problem: starting a new recognition session
// re-transcribes ~300ms of the previous session's tail audio. Desktop Chrome does not.
const PTT_IS_MOBILE = /Android|iPhone|iPad|iPod|CriOS/i.test(navigator.userAgent);


let pttRecognition = null;
let pttTranscript = "";     // full accumulated text for current hold
let pttHoldText = "";       // carry-forward across mid-hold restarts (mobile only)
let pttRestarting = false;  // true when restarting within the same hold
let pttToken = null;
let pttRestartTimer = null; // single tracked timer — prevents double-fire duplication

function convPttListen() {
  if (!convMode || !journalDictating) return;
  // Replace the token BEFORE abort so any synchronous onend from abort() sees a stale token and exits
  const myToken = pttToken = {};
  if (pttRestartTimer) { clearTimeout(pttRestartTimer); pttRestartTimer = null; }
  stopConvRecognition();
  if (pttRecognition) { try { pttRecognition.abort(); } catch {} pttRecognition = null; }
  const isRestart = pttRestarting;
  pttRestarting = false;
  if (!isRestart) pttHoldText = ""; // new hold — start fresh

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  pttRecognition = new SR();
  pttRecognition.lang = "en-US";
  pttRecognition.interimResults = true;
  // continuous=false on all platforms: delivers interim results word-by-word for live transcript display.
  // Mid-hold silence ends the session; the restart path below restarts immediately (desktop) or
  // after 50ms (mobile) so natural pauses don't break the hold. Echo guard covers inter-session echo.
  pttRecognition.continuous = false;
  setConvState("listening");
  if (isRestart) {
    setPttText(pttHoldText ? pttPreview(pttHoldText) : "");
  } else {
    convLabel.textContent = t("conv.label.recording");
  }

  // On mobile, discard finals arriving in the first 300ms of each session.
  // The Android mic buffer replays ~300ms of the previous session's tail audio as a near-instant echo.
  const ECHO_GUARD_MS = PTT_IS_MOBILE ? 300 : 0;
  const startedAt = Date.now();
  let sessionFinal = "";
  let sessionFinalIdx = 0;

  pttRecognition.onresult = e => {
    if (pttToken !== myToken) return;
    const elapsed = Date.now() - startedAt;
    const results = Array.from(e.results, r => ({ isFinal: r.isFinal, transcript: r[0].transcript }));
    const next = VoiceLogic.pttApplyResults({ sessionFinal, sessionFinalIdx }, results, elapsed, ECHO_GUARD_MS);
    sessionFinal = next.sessionFinal;
    sessionFinalIdx = next.sessionFinalIdx;
    pttTranscript = VoiceLogic.pttJoin(pttHoldText, sessionFinal);
    setPttText([pttTranscript, next.interim].filter(Boolean).join(" "));
  };

  const onStop = () => {
    if (pttToken !== myToken) return;
    pttRecognition = null;
    if (!convMode) return;
    pttTranscript = VoiceLogic.pttJoin(pttHoldText, sessionFinal);

    if (orbPttActive) {
      // Session ended mid-hold (mobile silence timeout, iOS quirk, or unexpected continuous=true end).
      // Restart on any platform — never show "paused" while the user is still holding.
      setConvState("listening"); // re-assert: orb must stay active during restart gap
      pttHoldText = pttTranscript;
      pttRestarting = true;
      if (pttRestartTimer) clearTimeout(pttRestartTimer);
      pttRestartTimer = setTimeout(() => {
        pttRestartTimer = null;
        if (orbPttActive && convMode) { convPttListen(); }
        else { pttRestarting = false; }
      }, PTT_IS_MOBILE ? 50 : 0);
      return;
    }
    processPttChunk();
  };

  pttRecognition.onend = onStop;
  pttRecognition.onerror = onStop;

  try {
    pttRecognition.start();
  } catch {
    pttRecognition = null;
    if (orbPttActive) {
      // start() threw (mic still releasing from previous session) — retry after longer delay
      if (pttRestartTimer) clearTimeout(pttRestartTimer);
      pttRestartTimer = setTimeout(() => {
        pttRestartTimer = null;
        if (orbPttActive && convMode) convPttListen();
        else { pttRestarting = false; setConvState("paused"); }
      }, 200);
    } else {
      setConvState("paused");
    }
  }
}

function processPttChunk() {
  pttRestarting = false;
  pttHoldText = "";
  if (pttRestartTimer) { clearTimeout(pttRestartTimer); pttRestartTimer = null; }
  if (!pttTranscript) {
    setConvState("paused");
    convLabel.textContent = journalChunks.length === 0
      ? t("conv.label.hold-to-record")
      : t("conv.label.chunks-ready");
    return;
  }
  if (PTT_IS_MOBILE && navigator.vibrate) navigator.vibrate(40); // confirm chunk saved
  journalChunks.push(pttTranscript);
  renderChunkList();
  updateJournalChunkCount();
  saveJournalDraft();
  convDiscardBtn.disabled = false;
  setConvState("paused");
  convLabel.textContent = t("conv.label.chunks-ready");
}

function convPttStop() {
  if (pttRecognition) {
    try { pttRecognition.stop(); } catch { try { pttRecognition.abort(); } catch {} pttRecognition = null; }
  }
}

// ---- Whisper voice input ----

// Silence detection — monitors the audio stream and auto-sends after speech + silence
// AudioContext + AnalyserNode are created once per recorder session and reused
// across all mute/unmute cycles. iOS Safari has a hard cap of ~6 simultaneous
// AudioContexts per page; the previous implementation closed and recreated on
// every cycle, which under rapid mute toggling would exhaust the cap and
// silently disable VAD for the rest of the session. (Per Rule 1c.)
// ---- Voice diagnostic line (hidden; /voice-debug toggles it; English only) ----
// Shows under the orb what the mic, the recogniser and the reply player are
// doing, to pin down Android phone-speaker failures the harness can't model.
// Off by default, and every call is a no-op while off.
const VOICE_DEBUG_KEY = "whoszoo_voice_debug";
let _vdbgEl = null;
let _vdbg = {};
function voiceDebugOn() { try { return localStorage.getItem(VOICE_DEBUG_KEY) === "1"; } catch { return false; } }
function vdbg(part, text) {
  if (!voiceDebugOn()) return;
  try {
    _vdbg[part] = text;
    if (!_vdbgEl) {
      _vdbgEl = document.createElement("div");
      _vdbgEl.className = "conv-audio-reason";
      _vdbgEl.style.whiteSpace = "pre-line";
      convAudioReasonEl.after(_vdbgEl);
    }
    _vdbgEl.textContent = ["mic", "rec", "player", "reply"].filter(k => _vdbg[k]).map(k => `${k}: ${_vdbg[k]}`).join("\n");
  } catch {}
}
function vdbgReset() { _vdbg = {}; if (_vdbgEl) _vdbgEl.textContent = ""; }
let _vdbgAnalysed = null; // the mic stream the loudness checker is wired to
function vdbgTrack(stream) {
  const tr = stream && stream.getAudioTracks && stream.getAudioTracks()[0];
  if (!tr) return "no track";
  let s = {};
  try { s = tr.getSettings ? tr.getSettings() : {}; } catch {}
  return `track ${tr.readyState}${tr.enabled ? "" : " disabled"}${tr.muted ? " MUTED" : ""} · echo ${s.echoCancellation} · gain ${s.autoGainControl}`;
}

let silenceRaf = null;
let silenceCtx = null;
let silenceAnalyser = null;
let silenceBuf = null;

function startSilenceDetection(stream) {
  // Cancel any active tick first, but keep the AudioContext alive.
  if (silenceRaf) { clearInterval(silenceRaf); silenceRaf = null; }
  try {
    if (!silenceCtx) {
      silenceCtx = new (window.AudioContext || window.webkitAudioContext)();
      silenceAnalyser = silenceCtx.createAnalyser();
      silenceAnalyser.fftSize = 1024;
      silenceCtx.createMediaStreamSource(stream).connect(silenceAnalyser);
      _vdbgAnalysed = stream;
      silenceBuf = new Float32Array(silenceAnalyser.fftSize);
    }
    let speechDetected = false;
    let silenceStart = null;
    const SPEECH_RMS  = 0.015; // RMS above this = speaking
    const SILENCE_RMS = 0.008; // RMS below this = silent
    const SILENCE_MS  = 900;   // ms of silence after speech before auto-send (was 1500)
    // Android on the phone speaker leaves this context suspended (it is created
    // after the mic opens, outside the tap), and a suspended context reads pure
    // silence: speech is never detected and "Listening..." never ends. Start it
    // now, and retry about once a second for as long as it stays suspended.
    let lastResume = 0;
    const ensureRunning = () => {
      // Only "suspended" (Android phone speaker). iOS "interrupted" (a phone call,
      // Siri) is left to the existing interruption handling, as before.
      if (!silenceCtx || silenceCtx.state !== "suspended") return;
      const now = Date.now();
      if (now - lastResume < 1000) return;
      lastResume = now;
      try { silenceCtx.resume().catch(() => {}); } catch {}
    };
    ensureRunning();
    let dbgPeak = 0, dbgTicks = 0;
    function tick() {
      if (!whisperRecorder) { stopSilenceDetection(); return; }
      ensureRunning();
      silenceAnalyser.getFloatTimeDomainData(silenceBuf);
      const rms = Math.sqrt(silenceBuf.reduce((s, v) => s + v * v, 0) / silenceBuf.length);
      if (voiceDebugOn()) try {
        dbgPeak = Math.max(dbgPeak, rms);
        if (++dbgTicks % 10 === 0) vdbg("mic", `level ${rms.toFixed(3)} · peak ${dbgPeak.toFixed(3)} (needs ${SPEECH_RMS}) · ${speechDetected ? "speech heard" : "no speech yet"} · checker ${silenceCtx && silenceCtx.state} · player ${thinkingAudioCtx ? thinkingAudioCtx.state : "none"}${_vdbgAnalysed === stream ? "" : " ON AN OLD MIC STREAM"} · ${vdbgTrack(stream)}`);
      } catch {}
      if (rms > SPEECH_RMS) { speechDetected = true; silenceStart = null; }
      else if (speechDetected && rms < SILENCE_RMS) {
        if (!silenceStart) silenceStart = Date.now();
        if (Date.now() - silenceStart > SILENCE_MS) {
          if (journalDictating && orbPttActive) {
            // Journal PTT: user holds the orb to control when recording ends.
            // Silence resets the timer — only pointerup stops the recording.
            silenceStart = null;
          } else {
            stopSilenceDetection();
            orbPttActive = false;
            stopWhisperRecorder().then(handleWhisperResult);
            return;
          }
        }
      }
    }
    // setInterval instead of requestAnimationFrame — rAF throttles/halts when
    // the Android screen dims, which freezes VAD and prevents auto-send.
    silenceRaf = setInterval(tick, 50);
  } catch { stopSilenceDetection(true); }
}

// Stops the VAD tick loop. Pass closeCtx=true to also tear down the
// AudioContext (only when the recorder itself is being destroyed — i.e. on
// orb-tap stop, send, or exit). On mute/unmute we keep the context alive.
function stopSilenceDetection(closeCtx = false) {
  if (silenceRaf) { clearInterval(silenceRaf); silenceRaf = null; }
  if (closeCtx && silenceCtx) {
    try { silenceCtx.close(); } catch {}
    silenceCtx = null;
    silenceAnalyser = null;
    silenceBuf = null;
  }
}

// Discard the current utterance and immediately restart recording on the same
// stream. Called on BOTH mute and unmute edges to ensure speech spoken around
// the mute tap is never sent. The key invariant: onstop and ondataavailable are
// nulled BEFORE stop() so the browser's final flush is dropped and
// handleWhisperResult is never called. A new MediaRecorder restores the WebM
// EBML header that would otherwise be missing from continued chunks.
function restartWhisperRecorder() {
  if (!whisperRecorder || !whisperStream) return;
  const old = whisperRecorder;
  old.ondataavailable = null;  // drop any buffered chunks on final flush
  old.onstop = null;           // prevent handleWhisperResult from firing
  try { old.stop(); } catch {}
  whisperChunks = [];
  whisperRecorder = null;
  stopSilenceDetection();      // kill the VAD closure (resets speechDetected latch)
  try {
    const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm"
                   : MediaRecorder.isTypeSupported("audio/mp4")  ? "audio/mp4" : "";
    whisperRecorder = new MediaRecorder(whisperStream, mimeType ? { mimeType } : {});
    whisperRecorder.ondataavailable = e => { if (e.data.size > 0) whisperChunks.push(e.data); };
    whisperRecorder.start(500);
    startSilenceDetection(whisperStream); // fresh closure — speechDetected starts false
  } catch {
    // Some Android builds are flaky on immediate MediaRecorder reuse — fall back
    whisperRecorder = null;
    orbPttActive = true;
    startWhisperPTT();
  }
}

async function startWhisperPTT() {
  const myToken = whisperStartToken = {};
  // The iOS pre-acquire belongs to the tap that made it. Take it now, so a later
  // turn can never reuse that promise after its stream has been released.
  const preAcquire = _iosMicPreAcquire;
  _iosMicPreAcquire = null;
  try {
    clearTimeout(_streamIdleTimer); _streamIdleTimer = null;
    stopThinkingSound(); // stops oscillators; AudioContext closed separately in exitConvMode
    stopConvAudio();     // stop any TTS playback that would otherwise be captured
    // Fresh chat-mode listen → wipe previous transcript. Journal PTT keeps the
    // existing chunk-list workflow; transcript element isn't its display target.
    if (!journalDictating) convTranscriptEl.textContent = "";
    setConvState("listening"); // pulsate orb immediately, before getUserMedia resolves
    // Mic-on chime — once per conv-mode session, chat-mode only.
    if (!_convChimePlayed && !journalDictating) {
      _convChimePlayed = true;
      playListenChime();
    }
    // Tell iOS we need the mic now — must happen before getUserMedia so WebKit
    // routes audio correctly during capture.
    if (isIOS() && typeof navigator !== 'undefined' && navigator.audioSession) {
      try { navigator.audioSession.type = 'play-and-record'; } catch {}
    }
    // Reuse the persistent stream if it's still live — avoids per-turn getUserMedia
    // latency on mobile (OS mic acquisition takes 500ms–2s each time).
    // On iOS: stream may have been pre-acquired at pointerdown (see _iosMicPreAcquire),
    // so we allow iOS to reuse whisperStream here; it is released after each turn in
    // stopWhisperRecorder(), so later turns call getUserMedia again (the pre-acquire is
    // taken once, at entry above, and never reused).
    // An audio device came or went while this mic was open: open a fresh one so
    // the phone routes this turn to the right speaker and mic.
    if (whisperStreamStale && whisperStream && !whisperRecorder) {
      try { whisperStream.getTracks().forEach(t => t.stop()); } catch {}
      whisperStream = null;
    }
    whisperStreamStale = false;
    const activeTracks = whisperStream && whisperStream.getTracks().filter(t => t.readyState === 'live' && !t.muted);
    if (!activeTracks || activeTracks.length === 0) {
      // On iOS, consume the pre-acquire promise (triggered at pointerdown in the gesture).
      // On Android/desktop, call getUserMedia directly — stream is held persistently.
      const streamPromise = preAcquire || navigator.mediaDevices.getUserMedia({ audio: true });
      convLabel.textContent = t("conv.label.starting");
      convLabel.classList.add("conv-label--starting");
      vdbg("mic", "opening the mic…");
      const stream = await streamPromise;
      vdbg("mic", `mic opened · ${vdbgTrack(stream)}`);
      if (whisperStartToken !== myToken) {
        // A hard stop, exit, lock or newer listen replaced us while the mic was
        // being granted: release this grant and leave the state to the newer owner.
        // On iOS the pre-acquire .then() may already have stored it in whisperStream;
        // outside conversation mode nobody will reuse it, so release it there too.
        if (stream !== whisperStream || !convMode) {
          stream.getTracks().forEach(t => t.stop());
          if (whisperStream === stream) whisperStream = null;
        }
        // No newer listen is starting (hard stop, exit or lock): end the Starting pulse.
        if (!orbPttActive) convLabel.classList.remove("conv-label--starting");
        return;
      }
      if (isIOS() && convMuted && !journalDictating) {
        // Muted while the mic was being granted: don't keep it (no indicator).
        stream.getTracks().forEach(t => t.stop());
        if (whisperStream === stream) whisperStream = null;
        orbPttActive = false;
        setConvState("listening");
        return;
      }
      if (journalDictating) {
        // Journal keeps its v1.9.2 label here; journal changes are a later stage.
        convLabel.classList.remove("conv-label--starting");
        convLabel.textContent = t("conv.label.listening");
      } else {
        setConvState("listening"); // the label goes through the table (muted or not)
      }
      if (!orbPttActive) {
        stream.getTracks().forEach(t => t.stop());
        setConvState(journalDictating ? "paused" : "idle");
        return;
      }
      // Release any stale stream before storing the new one (skip if it's the same stream
      // that the pre-acquire .then() callback already stored in whisperStream)
      if (whisperStream && whisperStream !== stream) { try { whisperStream.getTracks().forEach(t => t.stop()); } catch {} }
      whisperStream = stream;
      // Clear stream ref if the hardware revokes the mic (e.g. incoming call on mobile)
      stream.getTracks().forEach(t => { t.onended = () => { if (whisperStream === stream) whisperStream = null; }; });
    }
    if (!orbPttActive) {
      setConvState(journalDictating ? "paused" : "idle");
      return;
    }
    const stream = whisperStream;
    whisperChunks = [];
    const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm"
                   : MediaRecorder.isTypeSupported("audio/mp4")  ? "audio/mp4" : "";
    whisperRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
    whisperRecorder.ondataavailable = e => { if (e.data.size > 0) whisperChunks.push(e.data); };
    whisperRecorder.start(500); // timeslice so chunks emit periodically — lets us discard silent chunks on unmute
    // Journal mode always needs tracks enabled. Chat mode respects convMuted.
    // This also re-enables any tracks that were left disabled by a prior mute
    // cycle on a reused stream — critical on iOS where streams are persistent.
    const wantEnabled = journalDictating ? true : !convMuted;
    stream.getTracks().forEach(t => { t.enabled = wantEnabled; });
    if (!journalDictating) startSilenceDetection(stream);
  } catch {
    if (whisperStartToken !== myToken) return; // stale call: a newer one owns state, label and toasts
    orbPttActive = false;
    setConvState(journalDictating ? "paused" : "idle");
    showToast(t("toast.mic-denied"));
  }
}

function stopWhisperRecorder() {
  stopSilenceDetection(true); // recorder is being destroyed — close the AudioContext too
  return new Promise(resolve => {
    if (!whisperRecorder) { resolve(null); return; }
    whisperRecorder.onstop = () => {
      const mimeType = (whisperChunks[0] && whisperChunks[0].type) || "audio/webm";
      const blob = new Blob(whisperChunks, { type: mimeType });
      // On iOS: release the stream so WebKit can switch the audio session from
      // play-and-record back to playback — otherwise TTS plays through the earpiece
      // at low volume. Android/desktop keep the stream alive for low-latency restart.
      // Android: also release it if an audio device changed mid-sentence, so the
      // reply is routed afresh (Bluetooth connected or disconnected).
      if ((isIOS() || whisperStreamStale) && whisperStream) {
        try { whisperStream.getTracks().forEach(t => t.stop()); } catch {}
        whisperStream = null;
        whisperStreamStale = false;
      }
      // iOS: back to the loudspeaker now, not when the reply starts — otherwise the
      // thinking chime plays through the earpiece ("play-and-record") and is inaudible.
      if (isIOS() && navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch {} }
      whisperRecorder = null;
      whisperChunks = [];
      resolve(blob);
    };
    try { whisperRecorder.stop(); } catch { whisperRecorder = null; whisperChunks = []; resolve(null); }
  });
}

async function transcribeAudio(blob) {
  // A fresh AbortController per call (owned via ctl) so mute, hard stop, exit and lock can cancel
  // an in-flight transcription. Without this the network call completes and
  // bills tokens even when the user has already muted.
  const ctl = whisperTranscribeAbort = new AbortController();
  try {
    const res = await fetch(config.url + "/transcribe", {
      method: "POST",
      headers: {
        "Content-Type": blob.type || "audio/webm",
        "X-Session-Token": session.token,
        "X-Whisper-Language": localStorage.getItem(WHISPER_LANG_KEY) || "en",
      },
      body: blob,
      signal: ctl.signal,
    });
    const data = await res.json();
    if (!data.ok) {
      const err = new Error(data.error || "Transcription failed");
      err.code = data.error;
      throw err;
    }
    return (data.text || "").trim();
  } finally {
    if (whisperTranscribeAbort === ctl) whisperTranscribeAbort = null;
  }
}

async function handleWhisperResult(blob) {
  const myToken = currentTranscription;
  const wasJournal = journalDictating; // the lock clears journalDictating before this catch runs
  const fallback = journalDictating ? "paused" : "idle";
  if (!blob || blob.size < 500) { setConvState(fallback); return; }
  if (!journalDictating) {
    setConvState("thinking");
    // Whisper has a 1-3s /transcribe round-trip before we know what was heard.
    // Show a placeholder so the transcript area isn't a void during that gap;
    // the actual transcription replaces it the moment Whisper returns.
    convTranscriptEl.textContent = t("everyday.transcribing");
  }
  try {
    const text = await transcribeAudio(blob);
    if (currentTranscription !== myToken) return; // cancelled by tap/journal-entry/mute
    if (!text) { setConvState(fallback); return; }
    if (journalDictating) {
      processWhisperChunk(text);
    } else {
      // Show what Whisper heard before kicking off /chat. Persists through
      // thinking → speaking → next listen (until startWhisperPTT wipes on
      // the next cycle).
      convTranscriptEl.textContent = text;
      sendMessage(text, true);
    }
  } catch (err) {
    if (currentTranscription !== myToken) {
      // Cancelled by the lock, exit or a hard stop. A journal chunk can be
      // minutes of dictation: keep it rather than drop it with the turn.
      if (wasJournal) keepFailedRecording(blob);
      return;
    }
    // Clear the "Transcribing…" placeholder: left in place it reads as still working.
    if (!journalDictating) convTranscriptEl.textContent = "";
    // A journal chunk can be minutes of dictation; never discard it on a refusal.
    if (journalDictating) keepFailedRecording(blob);
    if (!noteVoiceProblem(err && err.code)) showToast(t("toast.transcription-failed"));
    setConvState(fallback);
  }
}

function processWhisperChunk(text) {
  if (!text || !text.trim()) {
    setConvState("paused");
    convLabel.textContent = journalChunks.length === 0
      ? t("conv.label.hold-to-record")
      : t("conv.label.chunks-ready");
    return;
  }
  if (PTT_IS_MOBILE && navigator.vibrate) navigator.vibrate(40);
  journalChunks.push(text.trim());
  renderChunkList();
  updateJournalChunkCount();
  saveJournalDraft();
  convDiscardBtn.disabled = false;
  setConvState("paused");
  convLabel.textContent = t("conv.label.chunks-ready");
}

let _journalFinishPending = false;

function finishJournal() {
  if (!journalDictating || journalChunks.length === 0) { exitConvMode(); return; }
  stopConvRecognition();
  convPttStop();
  setConvState("thinking");
  convLabel.textContent = t("everyday.saving-journal");
  convDiscardBtn.disabled = true;
  const chunkTexts = journalChunks.join("\n\n");
  clearJournalDraft();
  setJournalMode(false);
  exitConvMode();
  // brief=false so chat-mode rules apply — Claude emits the write proposal immediately
  // rather than treating this as another dictation chunk (brief=true triggers the
  // multi-turn journal rule that waits for a "done" signal).
  _journalFinishPending = true;
  sendMessage(`Save this journal entry:\n\n${chunkTexts}`, false);
}

// Finish button
convFinishBtn.addEventListener("click", finishJournal);

// Discard chunk in PTT journal mode — context-aware:
//   1. If a pill is being edited, commit/blur it then delete that pill
//   2. Else if a pill is selected (tap-to-select), delete that pill
//   3. Else pop the last chunk (original behavior)
// The per-pill ✕ button is still the most direct path for delete; the global
// Discard button stays as the fallback / discoverable affordance and the
// keyboard-friendly path (no precise tap required on the small ✕).
convDiscardBtn.addEventListener("click", () => {
  if (!journalDictating) {
    // Normal journal (non-PTT) discard — existing behavior handled in convListen closure
    return;
  }
  const editingPill  = journalChunkListEl.querySelector(".journal-chunk-pill.editing");
  const selectedPill = journalChunkListEl.querySelector(".journal-chunk-pill.selected");
  const targetPill   = editingPill || selectedPill;
  if (targetPill) {
    // Commit edit first so we operate on a clean DOM (commitPillEdit removes
    // the .editing class and the textarea). Even if the user discards without
    // saving, we still need the pill detached from the editing state so the
    // splice below removes the right chunk.
    if (editingPill) {
      // Don't call commitPillEdit — we're discarding, not saving. Just blur the
      // textarea to fire its blur handler (which has an orphan guard) and then
      // remove the editing class so the next renderChunkList rebuilds cleanly.
      const ta = editingPill.querySelector(".journal-chunk-pill-ta");
      if (ta) ta.blur();
      editingPill.classList.remove("editing");
    }
    const i = parseInt(targetPill.dataset.idx, 10);
    if (!Number.isNaN(i) && i >= 0 && i < journalChunks.length) {
      journalChunks.splice(i, 1);
    } else {
      journalChunks.pop();
    }
  } else {
    journalChunks.pop();
  }
  renderChunkList();
  updateJournalChunkCount();
  saveJournalDraft();
  convDiscardBtn.disabled = journalChunks.length === 0;
  convLabel.textContent = journalChunks.length === 0
    ? t("conv.label.hold-to-record")
    : t("conv.label.chunks-ready");
});

function stopConvRecognition() {
  if (convRecognition) {
    try { convRecognition.stop(); } catch {}
    convRecognition = null;
  }
}

function stopConvAudio() {
  if (convAudioSource) {
    const s = convAudioSource;
    convAudioSource = null;
    // Capture and null handler BEFORE stop() so the watchdog setTimeout
    // doesn't double-resolve; then invoke it to unblock any awaiting promise.
    const h = s.onended;
    try { s.onended = null; s.stop(); s.disconnect(); } catch {}
    if (h) try { h(); } catch {}
  }
  if (convAudio) {
    const a = convAudio;
    convAudio = null;
    a.pause();
    a.src = "";
    // Fire onerror to unblock any awaiting promise
    if (a.onerror) try { a.onerror(); } catch {}
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

// ---- Voice Output ----
function stripMdForSpeech(text) {
  return text
    .replace(/```[\s\S]*?```/g, "see code in chat")   // fenced code blocks
    .replace(/`[^`]*`/g, "")                           // inline code
    .replace(/https?:\/\/[^\s)>\]"]+/g, "see link in chat")  // URLs
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/#{1,6}\s+/g, "")
    .replace(/^[–—]\s*/gm, "")
    .replace(/\s{2,}/g, " ")                      // collapse extra whitespace
    .trim();
}

// A journal recording that could not be transcribed (daily allowance used up,
// network, size) is minutes of someone's words. Offer it as a file in the chat
// instead of dropping it. The object URL lives for the page session.
function keepFailedRecording(blob) {
  try {
    if (!blob || !blob.size) return;
    const ext = String(blob.type || "").includes("mp4") ? "m4a" : "webm";
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    const msg = appendMessage("system", t("voice.recording-kept"));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `journal-${stamp}.${ext}`;
    a.textContent = t("voice.recording-download");
    a.style.cssText = "display:block;margin-top:6px;color:var(--violet);";
    msg.appendChild(a);
  } catch {}
}

// The chat message appears once per problem per day, so a long voice session
// does not stack the same warning under every reply. The toast shows on EVERY
// failure: a repeat failure with nothing on screen looks like a frozen app
// (v1.9.0 live test). Returns true when it handled the code.
function noteVoiceProblem(code) {
  const keys = {
    voice_allowance_exhausted: "voice.allowance-exhausted",
    ai_not_configured: "voice.ai-not-configured",
    voice_credits_exhausted: "voice.credits-exhausted", // ElevenLabs credits used up, Cloudflare unavailable too
    voice_unavailable: "voice.unavailable",             // ElevenLabs failed, Cloudflare unavailable too
    elevenlabs_credits: "voice.fallback-credits",       // ElevenLabs credits used up; this reply used Asteria/Orion
    elevenlabs_error: "voice.fallback-error",           // ElevenLabs failed; this reply used Asteria/Orion
  };
  if (!keys[code]) return false;
  showToast(t(keys[code]));
  const today = new Date().toLocaleDateString("en-CA");
  const storeKey = "whoszoo_voice_notice_" + code;
  let seen = null;
  try { seen = localStorage.getItem(storeKey); } catch {}
  if (seen !== today) {
    try { localStorage.setItem(storeKey, today); } catch {}
    appendMessage("system", t(keys[code]));
  }
  return true;
}

// ---- Audio devices changing during voice mode (v1.9.12) ----
// While a page holds the mic, Android treats it like a call and picks the
// speaker or Bluetooth when the mic opens. Reusing that open mic after a
// Bluetooth device connects or disconnects keeps the old routing, so let it
// go: at once between turns, or as soon as the sentence being recorded ends.
// iPhone already releases the mic after every sentence.
let whisperStreamStale = false;
if (navigator.mediaDevices && typeof navigator.mediaDevices.addEventListener === "function") {
  navigator.mediaDevices.addEventListener("devicechange", () => {
    if (!convMode || !whisperStream || isIOS()) return;
    if (whisperRecorder) { whisperStreamStale = true; return; } // don't cut off the sentence
    try { whisperStream.getTracks().forEach(t => t.stop()); } catch {}
    whisperStream = null;
  });
}

// ---- Screen on during voice mode (v1.9.12) ----
// A hands-free conversation never touches the screen, so the phone's screen
// timeout used to fire mid-conversation. Hold a screen wake lock while voice
// mode is open; the browser drops it when the page is hidden, so it is asked
// for again when the page comes back.
let convWakeLock = null;
let convWakeLockPending = false;
async function acquireConvWakeLock() {
  if (!convMode || convWakeLock || convWakeLockPending) return;
  if (!navigator.wakeLock || document.visibilityState !== "visible") return;
  convWakeLockPending = true;
  try {
    const s = await navigator.wakeLock.request("screen");
    if (!convMode) { try { Promise.resolve(s.release()).catch(() => {}); } catch {} return; }
    convWakeLock = s;
    s.addEventListener("release", () => { if (convWakeLock === s) convWakeLock = null; });
  } catch {} finally { convWakeLockPending = false; }
}
function releaseConvWakeLock() {
  const s = convWakeLock;
  convWakeLock = null;
  if (s) { try { Promise.resolve(s.release()).catch(() => {}); } catch {} }
}

// ---- iPhone: a reply that can't start on its own ----
// iOS only lets audio start from a tap. When automatic playback fails, offer a
// "Tap to hear" button instead of falling silent; the small line under it says
// which step failed (diagnostic, English only, while the iPhone cause is confirmed).
let tapToHear = null; // { url, resolve }
function setAudioReason(text) {
  convAudioReasonEl.textContent = text || "";
  convAudioReasonEl.classList.toggle("hidden", !text);
}
function clearTapToHear() {
  setAudioReason("");
  if (!tapToHear) return;
  const p = tapToHear; tapToHear = null;
  convTapToHearBtn.classList.add("hidden");
  try { URL.revokeObjectURL(p.url); } catch {}
  p.resolve(false);
}
function offerTapToHear(blob, reason) {
  clearTapToHear();
  setAudioReason(reason);
  return new Promise(resolve => {
    tapToHear = { url: URL.createObjectURL(blob), resolve };
    convTapToHearBtn.classList.remove("hidden");
  });
}
convTapToHearBtn.addEventListener("click", () => {
  if (!tapToHear) return;
  const p = tapToHear; tapToHear = null;
  convTapToHearBtn.classList.add("hidden");
  // Synchronous on purpose: play() must start inside this tap.
  if (navigator.audioSession) { try { navigator.audioSession.type = "playback"; } catch {} }
  const a = new Audio(p.url);
  convAudio = a;
  let settled = false;
  const done = () => {
    if (settled) return; settled = true;
    if (convAudio === a) convAudio = null;
    try { URL.revokeObjectURL(p.url); } catch {}
    setAudioReason("");
    p.resolve(true);
  };
  a.onended = done; a.onerror = done;
  const pr = a.play();
  if (pr && pr.catch) pr.catch(done);
});

// /diagnostics: today's estimated use of Cloudflare's free daily voice
// allowance (Asteria/Orion and voice-to-text; ElevenLabs is billed separately).
function voiceUsageLines(v) {
  const h = Math.floor(v.resetsInMinutes / 60), m = v.resetsInMinutes % 60;
  const out = [`  Voice today: about ${v.units.toLocaleString("en-US")} of ${v.limit.toLocaleString("en-US")} free units (${v.pct}%) · ${v.speak} spoken ${v.speak === 1 ? "reply" : "replies"}, ${v.transcribe} ${v.transcribe === 1 ? "transcription" : "transcriptions"} · resets in ${h} h ${m} min (estimate)`];
  if (v.limitHitAt) {
    let when = v.limitHitAt;
    try { when = new Date(v.limitHitAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch {}
    out.push(`  ⚠ Free voice allowance used up at ${when} — voice is back after the reset`);
  }
  return out;
}

function speakWithBrowser(text) {
  return new Promise(resolve => {
    if (!window.speechSynthesis) { resolve(); return; }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    let settled = false;
    const done = how => { if (!settled) { settled = true; clearTimeout(wd); vdbg("reply", `${_vdbg.reply || ""} → phone voice ${how}`); resolve(); } };
    utter.onend = () => done("ended");
    utter.onerror = e => done(`error:${e && e.error}`);
    // iOS can no-op speak() outside a gesture (neither onend nor onerror fires).
    // Chrome desktop stalls long utterances after ~15s. Watchdog unblocks both.
    const wd = setTimeout(() => done("timed out (never spoke?)"), Math.min(60000, 3000 + text.length * 90));
    window.speechSynthesis.speak(utter);
  });
}

async function speakText(text, autoLoop = false) {
  const myToken = speakToken = {};
  const mine = () => speakToken === myToken;
  // After speaking: listen again, or go idle — only if this reply still owns the turn.
  const afterSpeak = () => {
    if (!mine() || !convMode || convState === "paused") return;
    if (autoLoop) resumeConvListening(); else setConvState("idle");
  };
  clearTapToHear();
  if (isIOS()) setAudioReason("");
  const ctxBefore = thinkingAudioCtx ? thinkingAudioCtx.state : "none";
  if (convMode) setConvState("speaking");
  // Switch iOS audio session to playback so TTS plays through the speaker,
  // not the earpiece. The mic was released in stopWhisperRecorder before we get here.
  if (isIOS() && typeof navigator !== 'undefined' && navigator.audioSession) {
    try { navigator.audioSession.type = 'playback'; } catch {}
  }
  const ctxAfterSwitch = thinkingAudioCtx ? thinkingAudioCtx.state : "none";
  const spokenText = stripMdForSpeech(text);

  // The previous call (if any) no longer owns the turn (speakToken was just
  // replaced): its pending promise resolves via its watchdog and then does nothing.
  // Defensive: kill any prior speakText still playing or fetching.
  if (convSpeakAbort) { try { convSpeakAbort.abort(); } catch {} convSpeakAbort = null; }
  if (convAudioSource) {
    const s = convAudioSource; convAudioSource = null;
    try { s.onended = null; s.stop(); s.disconnect(); } catch {}
  }
  if (convAudio) {
    try { convAudio.pause(); convAudio.src = ""; } catch {}
    convAudio = null;
  }

  try {
    // Aura voices are English-only. For another speech language use the phone's
    // own voice (silent on iOS outside a gesture, the same as any fallback).
    const speechLang = (localStorage.getItem(WHISPER_LANG_KEY) || "en").toLowerCase();
    const browserOnly = (voicePref === "asteria" || voicePref === "orion") && !speechLang.startsWith("en");
    convSpeakAbort = new AbortController();
    const res = browserOnly ? null : await api("/speak", "POST", { text: spokenText, voice: voicePref }, true, convSpeakAbort?.signal);
    convSpeakAbort = null;
    vdbg("player", `${thinkingAudioCtx ? thinkingAudioCtx.state : "none"}${thinkingAudioCtx && thinkingAudioCtx.sampleRate ? ` · ${thinkingAudioCtx.sampleRate} Hz` : ""}`);
    vdbg("reply", `/speak ${res ? res.status : "skipped (not English)"}`);
    if (!res || !res.ok) {
      let code = null;
      if (res) {
        try { code = (await res.json()).error; } catch {}
        noteVoiceProblem(code);
      }
      vdbg("reply", `/speak ${res ? res.status : "skipped"} ${code || ""}`);
      // iOS ignores speechSynthesis outside a gesture, so only speakWithBrowser's
      // watchdog (up to 60 s) ended it and the orb sat on "speaking" for each
      // reply. On iPhone, skip it for the cases that now happen routinely.
      const skipBrowserVoice = isIOS() && (browserOnly || ["voice_allowance_exhausted", "ai_not_configured", "voice_credits_exhausted", "voice_unavailable"].includes(code));
      if (!skipBrowserVoice && mine()) await speakWithBrowser(spokenText);
      afterSpeak();
      return;
    }
    // The worker re-voiced an ElevenLabs reply with Aura-1 (credits used up, or an error).
    { const fb = res.headers && res.headers.get && res.headers.get("X-Voice-Fallback"); if (fb) noteVoiceProblem(fb); }
    // Route TTS through the session AudioContext (created in enterConvMode inside a
    // real gesture). This bypasses HTMLMediaElement.play() which iOS blocks async.
    // If the context got suspended by mic teardown between turns, attempt a timed
    // resume — if it still won't run, fall back to Web Speech rather than hanging.
    if (thinkingAudioCtx && thinkingAudioCtx.state !== 'closed') {
      if (thinkingAudioCtx.state !== 'running') {
        await Promise.race([
          thinkingAudioCtx.resume().catch(() => {}),
          new Promise(r => setTimeout(r, 1500))
        ]);
        if (!mine()) return;
      }
      if (thinkingAudioCtx.state === 'running') {
        const arrayBuffer = await res.arrayBuffer();
        if (!mine()) return;
        let audioBuffer;
        try {
          audioBuffer = await thinkingAudioCtx.decodeAudioData(arrayBuffer.slice(0)); // a copy: decoding detaches its buffer
        } catch (e) {
          if (!mine()) return;
          if (!isIOS()) throw e;
          const type = (res.headers && res.headers.get && res.headers.get("Content-Type")) || "audio/mpeg";
          await offerTapToHear(new Blob([arrayBuffer], { type }), `iPhone audio: couldn't decode the reply (${(e && e.name) || "error"})`);
          afterSpeak();
          return;
        }
        if (!mine()) return;
        const dbgStart = Date.now();
        vdbg("reply", `/speak ${res.status} · ${arrayBuffer.byteLength} bytes · playing ${audioBuffer.duration.toFixed(1)}s on the player (${thinkingAudioCtx.state})`);
        await new Promise(resolve => {
          const ctx = thinkingAudioCtx;
          const src = ctx.createBufferSource();
          src.buffer = audioBuffer;
          src.connect(ctx.destination);
          convAudioSource = src;
          let settled = false;
          let wd = null;
          const done = how => {
            if (settled) return;
            settled = true;
            clearTimeout(wd);
            try { ctx.removeEventListener("statechange", onState); } catch {}
            if (convAudioSource === src) convAudioSource = null;
            vdbg("reply", `${_vdbg.reply || ""} → ${how} after ${((Date.now() - dbgStart) / 1000).toFixed(1)}s · player ${thinkingAudioCtx ? thinkingAudioCtx.state : "gone"}`);
            resolve();
          };
          // Android, Auto mode, phone speaker (observed 2026-12-21): the browser can
          // suspend this context the moment a reply starts, and a suspended context
          // never ends its sources — the orb sat on "speaking" in silence until the
          // watchdog. resume() didn't hold there, so hand the rest of the reply to a
          // media element instead. Never on iOS: an element can't play outside a gesture.
          const startedAt = ctx.currentTime;
          const onState = () => {
            if (settled || isIOS() || ctx.state !== "suspended" || convAudioSource !== src) return;
            const offset = Math.max(0, ctx.currentTime - startedAt);
            try { src.onended = null; src.stop(); src.disconnect(); } catch {}
            convAudioSource = null;
            clearTimeout(wd);
            vdbg("reply", `${_vdbg.reply || ""} → player suspended at ${offset.toFixed(1)}s, switched to media player`);
            const type = (res.headers && res.headers.get && res.headers.get("Content-Type")) || "audio/mpeg";
            const url = URL.createObjectURL(new Blob([arrayBuffer], { type }));
            const a = new Audio(url);
            convAudio = a;
            const finish = how => { try { URL.revokeObjectURL(url); } catch {} if (convAudio === a) convAudio = null; done(how); };
            a.onended = () => finish("ended on the media player");
            a.onerror = () => finish("media player stopped");
            try { if (offset > 0) a.currentTime = offset; } catch {}
            wd = setTimeout(() => finish("WATCHDOG (media player never finished)"), Math.max(0, audioBuffer.duration - offset) * 1000 + 4000);
            try { Promise.resolve(a.play()).catch(() => finish("media player refused")); } catch { finish("media player refused"); }
          };
          try { ctx.addEventListener("statechange", onState); } catch {}
          src.onended = () => done("ended");
          // Watchdog: if onended never fires (wedged context), unblock after duration + 2s
          wd = setTimeout(() => done("WATCHDOG (never finished)"), audioBuffer.duration * 1000 + 2000);
          src.start(0);
        });
      } else {
        // Context won't resume (e.g. interrupted state) — fall through to Web Speech
        const blob = await res.blob();
        if (!mine()) return;
        vdbg("reply", `/speak ${res.status} · player stuck ${thinkingAudioCtx.state} after resume`);
        if (isIOS()) await offerTapToHear(blob, `iPhone audio: ${ctxBefore} → ${ctxAfterSwitch} after switching to playback; resume left it ${thinkingAudioCtx.state}`);
        else await speakWithBrowser(spokenText);
        if (!mine()) return;
      }
    } else {
      const audioBlob = await res.blob();
      if (!mine()) return;
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      convAudio = audio;
      await new Promise((resolve, reject) => {
        audio.onended = resolve;
        audio.onerror = resolve;
        audio.play().catch(reject);
      });
      URL.revokeObjectURL(audioUrl);
      convAudio = null;
    }

    // After speaking: resume listening (while muted: Whisper keeps the track gated, Auto waits without a recogniser)
    afterSpeak();
    // If convState is "paused" (user hard-stopped), leave it as-is
  } catch (err) {
    convSpeakAbort = null;
    if (err.name === "AbortError") return;
    vdbg("reply", `${_vdbg.reply || ""} · ERROR ${err && err.name}`);
    if (mine()) await speakWithBrowser(spokenText);
    // In autoLoop conv mode, restart listening rather than dying silently
    afterSpeak();
  }
}

// ---- Backup crypto (Web Crypto API — no dependencies) ----

const BACKUP_FILES = ["people.md","reflections.md","fragments.md","loops.md",
                      "archive_people.md","archive_reflections.md","archive_fragments.md","archive_loops.md",
                      "deeparchive_people.md","deeparchive_reflections.md","deeparchive_fragments.md","deeparchive_loops.md"];

async function backupEncrypt(plaintext, password) {
  const enc  = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv   = crypto.getRandomValues(new Uint8Array(12));
  const keyMat = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    keyMat, { name: "AES-GCM", length: 256 }, false, ["encrypt"]
  );
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(plaintext));
  const out = new Uint8Array(16 + 12 + ct.byteLength);
  out.set(salt, 0); out.set(iv, 16); out.set(new Uint8Array(ct), 28);
  return out;
}

async function backupDecrypt(data, password) {
  const enc    = new TextEncoder();
  const salt   = data.slice(0, 16);
  const iv     = data.slice(16, 28);
  const ct     = data.slice(28);
  const keyMat = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    keyMat, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return new TextDecoder().decode(plain);
}

// ---- Export modal ----

function showExportError(msg) {
  exportModalErrorEl.textContent = msg;
  exportModalErrorEl.classList.remove("hidden");
}

exportModalCancel.addEventListener("click", () => {
  exportModal.classList.add("hidden");
});

exportModalConfirm.addEventListener("click", whileBusy(async () => {
  const pw  = exportPwEl.value;
  const pw2 = exportPw2El.value;
  exportModalErrorEl.classList.add("hidden");
  if (!pw)          { showExportError("Password is required."); return; }
  if (pw.length < 6){ showExportError("Password must be at least 6 characters."); return; }
  if (pw !== pw2)   { showExportError("Passwords don't match."); return; }

  exportModalConfirm.disabled = true;
  exportModalConfirm.textContent = t("everyday.exporting");
  try {
    const results = await Promise.all(BACKUP_FILES.map(async f => {
      const res     = await api(`/getMemoryFile?filename=${encodeURIComponent(f)}`, "GET");
      const content = res.ok ? await res.text() : "";
      return [f, content];
    }));
    const today = new Date().toISOString().split("T")[0];
    const payload = { version: 1, exportedAt: today, files: Object.fromEntries(results) };

    // Optionally bundle photos
    const includePhotos = document.getElementById("export-include-photos")?.checked;
    if (includePhotos) {
      const allContent = Object.values(payload.files).join("\n");
      const photoMatches = [...allContent.matchAll(/^[–-] Photo: (.+)$/gm)].map(m => m[1].trim());
      if (photoMatches.length) {
        const photosObj = {};
        await Promise.all(photoMatches.map(async fn => {
          try {
            const r = await api(`/photo/${encodeURIComponent(fn)}`, "GET");
            if (r.ok) {
              const buf = await r.arrayBuffer();
              // Chunked to avoid call-stack overflow on large photos (faster on mobile too)
              const bytes = new Uint8Array(buf);
              const CHUNK = 0x8000; // 32KB
              let b64 = "";
              for (let i = 0; i < bytes.length; i += CHUNK) {
                b64 += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
              }
              b64 = btoa(b64);
              photosObj[fn] = b64;
            }
          } catch {}
        }));
        if (Object.keys(photosObj).length) payload.photos = photosObj;
      }
    }

    const encrypted = await backupEncrypt(JSON.stringify(payload), pw);
    const blob = new Blob([encrypted], { type: "application/octet-stream" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `memory-backup-${today}.whoszoo`; a.click();
    URL.revokeObjectURL(url);
    exportModal.classList.add("hidden");
    appendMessage("system", t("everyday.export-done", { file: `memory-backup-${today}.whoszoo` }));
  } catch (err) {
    showExportError(`Export failed: ${errorText(err)}`);
  } finally {
    exportModalConfirm.disabled = false;
    exportModalConfirm.textContent = t("modal.btn-export-confirm");
  }
}));

// ---- Import modal ----

function showImportError(msg) {
  importModalErrorEl.textContent = msg;
  importModalErrorEl.classList.remove("hidden");
}
function showImportError2(msg) {
  importModalError2.textContent = msg;
  importModalError2.classList.remove("hidden");
}
function closeImportModal() {
  importModal.classList.add("hidden");
  importPendingPayload = null;
  importFileInput.value = "";
}

importModalCancel.addEventListener("click",  closeImportModal);
importModalCancel2.addEventListener("click", closeImportModal);
importModalBack.addEventListener("click", () => {
  importPhase2.classList.add("hidden");
  importPhase1.classList.remove("hidden");
  importConfirmInput.value = "";
  importModalError2.classList.add("hidden");
  importModalConfirmBtn.disabled = true;
  importPendingPayload = null;
  importPwEl.value = "";
  importModalErrorEl.classList.add("hidden");
  setTimeout(() => importPwEl.focus(), 50);
});

// ---- Re-auth Gate (passphrase confirmation for /export, /export-plain, /import) ----
//
// These three actions each produce a complete, portable, re-importable copy of
// every memory file. An unattended unlocked session could otherwise yield one
// in seconds, and /export is entirely client-side so it left no trace at all.
//
// The passphrase — not the Access Key — is the factor here. It is the only
// secret that lives solely in the user's head; the Access Key is one we tell
// people to screenshot and keep in a notes app, so on a device that is already
// unlocked it is the weaker of the two. Confirming also writes the action to
// login_log, which is what makes an export visible after the fact.

let reauthAction = null;

function closeReauthGate() {
  accessKeyGateModal.classList.add("hidden");
  accessKeyGateInput.value = "";
  accessKeyGateConfirm.disabled = true;
  accessKeyGateError.classList.add("hidden");
  accessKeyGateCallback = null;
  reauthAction = null;
}

function showReauthGate(action, callback) {
  reauthAction = action;
  accessKeyGateCallback = callback;
  accessKeyGateInput.value = "";
  accessKeyGateConfirm.disabled = true;
  accessKeyGateError.classList.add("hidden");
  accessKeyGateModal.classList.remove("hidden");
  setTimeout(() => accessKeyGateInput.focus(), 50);
}

accessKeyGateInput.addEventListener("input", () => {
  accessKeyGateConfirm.disabled = accessKeyGateInput.value.trim().length < 1;
});

accessKeyGateCancel.addEventListener("click", closeReauthGate);

accessKeyGateInput.addEventListener("keydown", e => {
  if (e.key === "Enter" && !accessKeyGateConfirm.disabled) accessKeyGateConfirm.click();
});

accessKeyGateConfirm.addEventListener("click", whileBusy(async () => {
  const key = accessKeyGateInput.value.trim();
  if (!key) return;
  accessKeyGateError.classList.add("hidden");
  accessKeyGateConfirm.disabled = true;
  accessKeyGateConfirm.textContent = t("everyday.verifying");
  try {
    const res  = await api("/verifyPassphrase", "POST", { password: key, action: reauthAction });
    const data = await res.json().catch(() => ({}));
    if (!data.ok) {
      accessKeyGateError.textContent = data.error || t("modal.reauth-wrong");
      accessKeyGateError.classList.remove("hidden");
      return;
    }
    const cb = accessKeyGateCallback;
    closeReauthGate();
    if (cb) cb();
  } catch (err) {
    accessKeyGateError.textContent = t("everyday.verify-failed", { error: errorText(err) });
    accessKeyGateError.classList.remove("hidden");
  } finally {
    accessKeyGateConfirm.disabled = false;
    accessKeyGateConfirm.textContent = t("modal.btn-access-confirm");
  }
}));

importFileInput.addEventListener("change", async () => {
  const file = importFileInput.files[0];
  if (!file) return;
  importFilenameEl.textContent = file.name;
  importModalErrorEl.classList.add("hidden");

  if (file.name.toLowerCase().endsWith(".zip")) {
    // Plain-text zip path — detect known .md files, skip decrypt phase
    try {
      const buf = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(buf);
      const files = {};
      for (const f of BACKUP_FILES) {
        const entry = zip.file(f);
        if (entry) files[f] = await entry.async("string");
      }
      if (Object.keys(files).length === 0) {
        importPhase1.classList.remove("hidden");
        importPhase2.classList.add("hidden");
        importModal.classList.remove("hidden");
        showImportError("No recognized memory files found in this zip. Expected files named people.md, loops.md, etc. at the root level.");
        return;
      }
      const found = Object.keys(files).length;
      const lines = [`Source:   plain text zip  (${found} of ${BACKUP_FILES.length} files present)`, ""];
      BACKUP_FILES.forEach(f => {
        if (files[f] !== undefined) {
          const kb = (files[f].length / 1024).toFixed(1);
          const sections = (files[f].match(/^## /gm) || []).length;
          lines.push(`  ${f.padEnd(30)} ${String(sections).padStart(3)} records   ${kb} KB`);
        } else {
          lines.push(`  ${f.padEnd(30)}   —  (not in zip — unchanged)`);
        }
      });
      importSummaryEl.textContent = lines.join("\n");
      importConfirmInput.value = "";
      importModalError2.classList.add("hidden");
      importModalConfirmBtn.disabled = true;
      importPendingPayload = { files, exportedAt: "plain text zip" };
      importPhase1.classList.add("hidden");
      importPhase2.classList.remove("hidden");
      importModal.classList.remove("hidden");
      setTimeout(() => importConfirmInput.focus(), 50);
    } catch (err) {
      importPhase1.classList.remove("hidden");
      importPhase2.classList.add("hidden");
      importModal.classList.remove("hidden");
      showImportError(`Could not read zip: ${errorText(err)}`);
    }
  } else {
    // Encrypted backup path — existing Phase 1 (password) flow
    importPwEl.value = "";
    importPhase1.classList.remove("hidden");
    importPhase2.classList.add("hidden");
    importModal.classList.remove("hidden");
    setTimeout(() => importPwEl.focus(), 50);
  }
});

importModalDecrypt.addEventListener("click", whileBusy(async () => {
  const pw = importPwEl.value;
  importModalErrorEl.classList.add("hidden");
  if (!pw) { showImportError("Password is required."); return; }

  importModalDecrypt.disabled = true;
  importModalDecrypt.textContent = t("everyday.decrypting");
  try {
    const file = importFileInput.files[0];
    const buf  = await file.arrayBuffer();
    let decrypted;
    try {
      decrypted = await backupDecrypt(new Uint8Array(buf), pw);
    } catch {
      showImportError("Wrong password or corrupted file.");
      return;
    }
    const payload = JSON.parse(decrypted);
    if (!payload.version || !payload.files) throw new Error("Invalid backup file format.");

    const lines = [`Exported:  ${payload.exportedAt || "unknown date"}`,""];
    BACKUP_FILES.forEach(f => {
      const content  = payload.files[f] || "";
      const kb       = (content.length / 1024).toFixed(1);
      const sections = (content.match(/^## /gm) || []).length;
      lines.push(`  ${f.padEnd(28)} ${String(sections).padStart(3)} records   ${kb} KB`);
    });
    importSummaryEl.textContent = lines.join("\n");
    importConfirmInput.value = "";
    importModalError2.classList.add("hidden");
    importModalConfirmBtn.disabled = true;
    importPhase1.classList.add("hidden");
    importPhase2.classList.remove("hidden");
    setTimeout(() => importConfirmInput.focus(), 50);
    importPendingPayload = payload;
  } catch (err) {
    showImportError(`Import failed: ${errorText(err)}`);
  } finally {
    importModalDecrypt.disabled = false;
    importModalDecrypt.textContent = t("modal.btn-import-decrypt");
  }
}));

importConfirmInput.addEventListener("input", () => {
  importModalConfirmBtn.disabled = importConfirmInput.value.trim().toLowerCase() !== "overwrite";
});

// ---- Export Zip (unencrypted) ----

exportZipInput.addEventListener("input", () => {
  exportZipConfirm.disabled = exportZipInput.value.trim().toLowerCase() !== "unencrypted";
});

exportZipCancel.addEventListener("click", () => {
  exportZipModal.classList.add("hidden");
  exportZipInput.value = "";
  exportZipConfirm.disabled = true;
});

exportZipConfirm.addEventListener("click", whileBusy(async () => {
  exportZipError.classList.add("hidden");
  exportZipConfirm.disabled = true;
  exportZipConfirm.textContent = t("everyday.zip-building");
  try {
    const results = await Promise.all(BACKUP_FILES.map(async f => {
      const res     = await api(`/getMemoryFile?filename=${encodeURIComponent(f)}`, "GET");
      const content = res.ok ? await res.text() : "";
      return [f, content];
    }));
    const zip = new JSZip();
    results.forEach(([f, content]) => zip.file(f, content));

    // Optionally bundle photos
    const includePhotosZip = document.getElementById("export-zip-include-photos")?.checked;
    let zipPhotoSuccess = 0;
    let zipPhotoTotal = 0;
    if (includePhotosZip) {
      const allContent = results.map(([, c]) => c).join("\n");
      const photoMatches = [...allContent.matchAll(/^[–-] Photo: (.+)$/gm)].map(m => m[1].trim());
      zipPhotoTotal = photoMatches.length;
      await Promise.all(photoMatches.map(async fn => {
        try {
          const r = await api(`/photo/${encodeURIComponent(fn)}`, "GET");
          if (r.ok) {
            const buf = await r.arrayBuffer();
            zip.file(`photos/${fn}`, buf);
            zipPhotoSuccess++;
          }
        } catch {}
      }));
    }

    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
    const today = new Date().toISOString().split("T")[0];
    const url = URL.createObjectURL(blob);
    const a   = document.createElement("a");
    a.href = url; a.download = `memory-export-${today}.zip`; a.click();
    URL.revokeObjectURL(url);
    exportZipModal.classList.add("hidden");
    exportZipInput.value = "";
    appendMessage("system", t("everyday.zip-done", { file: `memory-export-${today}.zip` }));
    if (zipPhotoTotal > 0) {
      appendMessage("system", t("chat.photo-zip-summary", { done: zipPhotoSuccess, total: zipPhotoTotal }));
    }
  } catch (err) {
    exportZipError.textContent = t("everyday.zip-failed", { error: errorText(err) });
    exportZipError.classList.remove("hidden");
  } finally {
    exportZipConfirm.disabled = false;
    exportZipConfirm.textContent = t("modal.btn-export-zip-confirm");
  }
}));

importModalConfirmBtn.addEventListener("click", whileBusy(async () => {
  if (!importPendingPayload) return;
  const payload = importPendingPayload; // closing the window clears the shared one
  importModalError2.classList.add("hidden");
  importModalConfirmBtn.disabled = true;
  importModalConfirmBtn.textContent = t("everyday.importing");
  try {
    const entries = Object.entries(payload.files).filter(([f]) => BACKUP_FILES.includes(f));
    for (const [filename, content] of entries) {
      const res  = await api("/putMemoryFile", "POST", { filename, content });
      const data = await res.json();
      if (!data.ok) throw new Error(`Failed to write ${filename}`);
    }

    // Restore photos if present in payload
    const photoEntries = Object.entries(payload.photos || {});
    let photosDone = 0;
    if (photoEntries.length) {
      appendMessage("system", t("chat.photo-restore-progress", { done: 0, total: photoEntries.length }));
      const lastMsg = document.querySelector(".messages .message.system:last-child");
      for (const [fn, b64] of photoEntries) {
        try {
          const ext = fn.split(".").pop() || "jpg";
          const mimeMap = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
          const mimeType = mimeMap[ext] || "image/jpeg";
          const r = await api("/uploadPhoto", "POST", { filename: fn, imageBase64: b64, mimeType, skipIncrement: true });
          const d = await r.json();
          if (d.ok) {
            photosDone++;
            if (lastMsg) lastMsg.textContent = t("chat.photo-restore-progress", { done: photosDone, total: photoEntries.length });
          }
        } catch {}
      }
    }

    closeImportModal();
    const photoNote = photoEntries.length
      ? photosDone === photoEntries.length
        ? ` · ${t("chat.photo-restore-all", { n: photosDone })}`
        : photosDone === 0
          ? ` · ${t("chat.photo-restore-none")}`
          : ` · ${t("chat.photo-restore-partial", { done: photosDone, total: photoEntries.length })}`
      : "";
    appendMessage("system", t("everyday.import-done", { n: entries.length, photos: photoNote }));
    setTimeout(() => startSession(true), 1500);
  } catch (err) {
    showImportError2(`Import failed: ${errorText(err)}`);
    importModalConfirmBtn.disabled = false;
    importModalConfirmBtn.textContent = t("modal.btn-import-confirm");
  }
}));

// ---- API ----
async function api(path, method = "GET", body = null, auth = true, signal = null) {
  const headers = { "Content-Type": "application/json" };
  if (auth && session?.token) headers["X-Session-Token"] = session.token;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  if (signal) opts.signal = signal;
  return fetch(config.url + path, opts);
}

// ---- Attachment handling ----

const SUPPORTED_TYPES = ["image/jpeg","image/png","image/gif","image/webp","application/pdf","text/plain"];
const OFFICE_EXTS = /\.(docx?|xlsx?|pptx?|odt|ods)$/i;

function readFileAsAttachment(file) {
  return new Promise((resolve, reject) => {
    if (OFFICE_EXTS.test(file.name)) {
      reject(new Error("Word/Excel files aren't supported. Please save as PDF first.")); return;
    }
    if (!SUPPORTED_TYPES.includes(file.type)) {
      reject(new Error(`File type "${file.type || file.name.split('.').pop()}" not supported. Use images, PDF, or TXT.`)); return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("File too large (max 10 MB). Try compressing it first.")); return;
    }
    if (file.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = e => resolve({ type: "text", text: e.target.result, name: file.name });
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = e => {
        const dataUrl = e.target.result;
        const base64 = dataUrl.split(",")[1];
        resolve({ type: file.type.startsWith("image/") ? "image" : "document",
          mimeType: file.type, base64, dataUrl, name: file.name });
      };
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    }
  });
}

const MAX_ATTACHMENTS = 5;

async function handleFileInput(file) {
  if (pendingAttachments.length >= MAX_ATTACHMENTS) {
    showToast(t("toast.max-attachments", { n: MAX_ATTACHMENTS }));
    return;
  }
  try {
    const att = await readFileAsAttachment(file);
    pendingAttachments.push(att);
    rebuildAttachmentPreviews();
    inputEl.focus();
  } catch (err) {
    showToast(errorText(err));
  }
}

function rebuildAttachmentPreviews() {
  attachmentPreview.innerHTML = "";
  if (!pendingAttachments.length) {
    attachmentPreview.classList.add("hidden");
    inputEl.placeholder = t("chat.input-placeholder");
    attachBtn.classList.remove("has-file");
    return;
  }
  pendingAttachments.forEach((att, idx) => {
    const card = document.createElement("div");
    card.className = "attachment-card";
    if (att.type === "image") {
      const img = document.createElement("img");
      img.src = att.dataUrl;
      img.className = "attachment-thumb-img";
      img.alt = att.name;
      card.appendChild(img);
    } else {
      const icon = document.createElement("span");
      icon.className = "attachment-thumb-label";
      icon.textContent = (att.type === "document" ? "📄 " : "📝 ") + att.name;
      card.appendChild(icon);
    }
    const removeBtn = document.createElement("button");
    removeBtn.className = "attachment-clear-btn";
    removeBtn.title = t("tooltip.remove");
    removeBtn.setAttribute("aria-label", t("tooltip.remove"));
    removeBtn.textContent = "✕";
    removeBtn.addEventListener("click", () => {
      pendingAttachments.splice(idx, 1);
      rebuildAttachmentPreviews();
    });
    card.appendChild(removeBtn);
    attachmentPreview.appendChild(card);
  });
  attachmentPreview.classList.remove("hidden");
  inputEl.placeholder = t("chat.attach-placeholder");
  attachBtn.classList.toggle("has-file", pendingAttachments.length > 0);
}

function updateContextAttachBar() {
  if (attachmentsInHistory.length === 0) {
    contextAttachBar.classList.add("hidden");
    return;
  }
  const names = attachmentsInHistory.map(a => a.name).join(", ");
  const imageCount = attachmentsInHistory.filter(a => a.type === "image").length;
  let msg = `${names} in context`;
  if (imageCount > 0) {
    msg += ` · ⚠ ${imageCount} image${imageCount > 1 ? "s" : ""} cost tokens every turn`;
  }
  msg += " · /cls to clear";
  contextAttachNames.textContent = msg;
  contextAttachBar.classList.remove("hidden");
}

function updateVaultBar() {
  const bar = document.getElementById("vault-context-bar");
  const label = document.getElementById("vault-context-label");
  if (!bar || !label) return;
  if (pendingRecallContext) {
    label.textContent = pendingRecallContext.section;
    bar.classList.remove("hidden");
  } else {
    bar.classList.add("hidden");
  }
}

function updateDeepRecordBadge(count) {
  const badge = document.getElementById("deep-record-badge");
  const countEl = document.getElementById("deep-record-count");
  if (!badge || !countEl) return;
  if (count > 0) {
    countEl.textContent = count;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}

async function refreshDeepBadge() {
  try {
    const res = await api("/healthz", "GET");
    const data = await res.json();
    if (data.ok) updateDeepRecordBadge(data.deepRecordCount || 0);
  } catch {}
}

function clearAttachment() {
  pendingAttachments = [];
  attachmentPreview.innerHTML = "";
  attachmentPreview.classList.add("hidden");
  inputEl.placeholder = t("chat.input-placeholder");
  attachBtn.classList.remove("has-file");
  fileInput.value = "";
}

function appendAttachmentThumbs(atts) {
  const el = document.createElement("div");
  el.className = "message user attachment-msg";
  for (const att of atts) {
    if (att.type === "image") {
      const img = document.createElement("img");
      img.src = att.dataUrl;
      img.className = "chat-thumb";
      el.appendChild(img);
    } else {
      const span = document.createElement("span");
      span.className = "chat-doc-label";
      span.textContent = (att.type === "document" ? "📄 " : "📝 ") + att.name;
      el.appendChild(span);
    }
  }
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return el;
}

// ■ Stop button — aborts in-flight streaming response
stopBtn.addEventListener("click", () => {
  if (convChatAbort) { convChatAbort.abort(); convChatAbort = null; }
});

// + button — triggers file picker (works on desktop, iOS, Android)
attachBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", async () => {
  const files = Array.from(fileInput.files);
  if (!files.length) return;
  for (const file of files) await handleFileInput(file);
  inputEl.focus();
  fileInput.value = ""; // reset so same file can be re-selected
});

// ---- Contacts Import (.vcf / .csv) ----

function parseVcf(text) {
  const contacts = [];
  const cards = text.split(/BEGIN:VCARD/i).slice(1);
  for (const card of cards) {
    const get = (key) => {
      const m = card.match(new RegExp(`^${key}[^:]*:(.+)$`, "im"));
      return m ? m[1].replace(/\\n/g, " ").replace(/\\,/g, ",").trim() : "";
    };
    const getAll = (key) => {
      const re = new RegExp(`^${key}[^:]*:(.+)$`, "gim");
      return [...card.matchAll(re)].map(m => m[1].replace(/\\n/g, " ").trim());
    };
    let name = get("FN");
    if (!name) {
      const n = get("N").split(";");
      name = [n[1], n[0]].filter(Boolean).join(" ").trim();
    }
    if (!name) continue;
    const phones = getAll("TEL");
    const emails = getAll("EMAIL");
    const org = get("ORG").split(";")[0].trim();
    const bday = get("BDAY").replace(/\D/g, "").replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
    contacts.push({ name, phones, emails, org, bday });
  }
  return contacts;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.replace(/^"|"$/g, "").trim().toLowerCase());
  const idx = (keys) => keys.map(k => headers.findIndex(h => h.includes(k))).find(i => i >= 0) ?? -1;
  const iFirst = idx(["first name", "first"]);
  const iLast = idx(["last name", "last", "surname"]);
  const iName = idx(["name", "full name", "display name"]);
  const iEmail = idx(["email", "e-mail"]);
  const iPhone = idx(["phone", "mobile", "tel", "cell"]);
  const iOrg = idx(["company", "organization", "org"]);
  const contacts = [];
  for (const line of lines.slice(1)) {
    const cols = (() => {
      const out = []; let i = 0;
      while (i <= line.length) {
        if (line[i] === '"') {
          let j = i + 1;
          while (j < line.length && !(line[j] === '"' && line[j+1] !== '"')) j++;
          out.push(line.slice(i+1, j).replace(/""/g, '"').trim());
          i = j + 2; // skip closing quote + comma
        } else {
          const c = line.indexOf(',', i);
          if (c === -1) { out.push(line.slice(i).trim()); break; }
          out.push(line.slice(i, c).trim());
          i = c + 1;
        }
      }
      return out;
    })();
    let name = "";
    if (iName >= 0) name = cols[iName] || "";
    if (!name && iFirst >= 0) name = [cols[iFirst], iLast >= 0 ? cols[iLast] : ""].filter(Boolean).join(" ").trim();
    if (!name) continue;
    const phone = iPhone >= 0 ? cols[iPhone] || "" : "";
    const email = iEmail >= 0 ? cols[iEmail] || "" : "";
    const org = iOrg >= 0 ? cols[iOrg] || "" : "";
    contacts.push({ name, phones: phone ? [phone] : [], emails: email ? [email] : [], org, bday: "" });
  }
  return contacts;
}

function contactToSection(c) {
  const today = new Date().toLocaleDateString("en-CA");
  const tags = ["personal, contact"];
  if (c.org) tags[0] = "work, contact";
  let md = `## ${c.name}\n– Tags: ${tags[0]}\n– Intent: imported contact\n`;
  if (c.org) md += `\n### Work\n${c.org}\n`;
  const contactLines = [
    ...c.phones.map((p, i) => `– ${i === 0 ? "Mobile" : "Phone " + (i + 1)}: ${p}`),
    ...c.emails.map((e, i) => `– ${i === 0 ? "Email" : "Email " + (i + 1)}: ${e}`),
  ];
  if (contactLines.length) md += `\n### Contact\n${contactLines.join("\n")}\n`;
  if (c.bday) md += `\n### Family\n– Birthday: ${c.bday}\n`;
  md += `\n### Timeline\n– **${today}**: Imported from contacts\n`;
  return md;
}

document.getElementById("import-contacts-input").addEventListener("change", async function() {
  const file = this.files[0];
  if (!file) return;
  this.value = "";
  const text = await file.text();
  const isVcf = file.name.toLowerCase().endsWith(".vcf");
  const contacts = isVcf ? parseVcf(text) : parseCsv(text);
  if (!contacts.length) {
    appendMessage("system", t("contacts.none", { file: file.name }));
    return;
  }

  // Volume guard — show count + token estimate and require confirmation
  const estTokens = Math.round(contacts.length * 40);
  let warningLine = "";
  if (contacts.length > 100) {
    warningLine = t("contacts.warn-tokens", { n: estTokens.toLocaleString() });
    if (contacts.length > 300) warningLine += t("contacts.warn-batch");
  }

  const confirmed = await new Promise(resolve => {
    const msgEl = appendMessage("system",
      t(contacts.length === 1 ? "contacts.found-one" : "contacts.found-many", { n: contacts.length, file: file.name, warn: warningLine }));
    const btnRow = document.createElement("div");
    btnRow.style.cssText = "display:flex;gap:8px;margin-top:10px;";
    const importBtn = document.createElement("button");
    importBtn.className = "source-btn";
    importBtn.textContent = t("contacts.import-btn", { n: contacts.length });
    const cancelBtn = document.createElement("button");
    cancelBtn.className = "source-btn";
    cancelBtn.style.opacity = "0.6";
    cancelBtn.textContent = t("modal.btn-cancel");
    btnRow.appendChild(importBtn);
    btnRow.appendChild(cancelBtn);
    msgEl.appendChild(btnRow);
    importBtn.addEventListener("click", () => { msgEl.remove(); resolve(true); });
    cancelBtn.addEventListener("click", () => { msgEl.remove(); resolve(false); });
  });

  if (!confirmed) return;

  const progressMsg = appendMessage("system", t("contacts.importing", { i: 1, n: contacts.length }));
  let added = 0, skipped = 0, failed = 0;
  for (let i = 0; i < contacts.length; i++) {
    const c = contacts[i];
    progressMsg.textContent = t("contacts.importing-name", { i: i + 1, n: contacts.length, name: c.name });
    try {
      const res = await api("/insertSection", "POST", {
        filename: "people.md",
        section: contactToSection(c),
        ifExists: "skip",
      });
      const d = await res.json();
      if (d.ok && d.skipped) skipped++;
      else if (d.ok) added++;
      else failed++;
    } catch { failed++; }
  }
  progressMsg.remove();
  const parts = [];
  if (added) parts.push(t(added === 1 ? "contacts.added-one" : "contacts.added-many", { n: added }));
  if (skipped) parts.push(t("contacts.skipped", { n: skipped }));
  if (failed) parts.push(t("contacts.failed", { n: failed }));
  appendMessage("system", t("contacts.done", { parts: parts.join(", ") }));
});

// Drag & drop
chatScreen.addEventListener("dragenter", e => {
  e.preventDefault();
  dragCounter++;
  dropOverlay.classList.remove("hidden");
});
chatScreen.addEventListener("dragleave", () => {
  dragCounter--;
  if (dragCounter <= 0) { dragCounter = 0; dropOverlay.classList.add("hidden"); }
});
chatScreen.addEventListener("dragover", e => e.preventDefault());
chatScreen.addEventListener("drop", async e => {
  e.preventDefault();
  dragCounter = 0;
  dropOverlay.classList.add("hidden");
  const file = e.dataTransfer.files[0];
  if (file) await handleFileInput(file);
});

// Paste (images from clipboard) — works even when the chat input has focus
document.addEventListener("paste", async e => {
  const imageItem = Array.from(e.clipboardData.items)
    .find(i => i.kind === "file" && i.type.startsWith("image/"));
  if (!imageItem) return; // text paste — let browser handle normally
  e.preventDefault();
  const blob = imageItem.getAsFile();
  if (!blob) return;
  const ext = imageItem.type === "image/png" ? "png" : imageItem.type === "image/jpeg" ? "jpg" : "png";
  const file = new File([blob], `screenshot-${Date.now()}.${ext}`, { type: imageItem.type });
  await handleFileInput(file);
});

// ---- Utils ----
function hasSpeechRecognition() {
  return "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
}
function isIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
         (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function useWhisper() {
  return voiceInputPref === "whisper" || isIOS();
}

// One-time notice before the first voice session in Auto mode.
//
// Auto transcribes with the browser's own Web Speech Recognition API, which on
// Chrome and Edge is NOT on-device — the browser streams the clip to Google's
// speech service along with this site's domain. That path never touches the
// Worker, so it falls outside the "your notes stay in your Cloudflare account"
// boundary the rest of the app maintains. Users who speak a client's name into
// voice mode deserve to know that before they do it, not afterwards.
//
// Deliberately placed here rather than in Settings: the decision that matters
// happens when someone starts talking, not when they browse preferences.
// iOS never sees this — useWhisper() is always true there (no Web Speech API).
// Returns true if the notice was shown, in which case the caller must NOT open
// conv mode; each button re-calls enterConvMode() once the choice is recorded.
function maybeShowVoicePrivacyNotice() {
  if (useWhisper()) return false;
  // A throwing/erased localStorage means we can't record having shown this, and
  // a notice that reappears every session is worse than one that never does.
  try { if (localStorage.getItem(VOICE_PRIVACY_KEY)) return false; } catch { return false; }

  appendMessage("system", t("voice.privacy.body"));
  const hint = document.createElement("div");
  hint.className = "archive-hint";
  hint.innerHTML = `<button class="archive-hint-btn">${t("voice.privacy.switch")}</button>` +
                   `<button class="archive-hint-btn recall-hint-btn">${t("voice.privacy.keep")}</button>`;
  const record = () => {
    hint.remove();
    try { localStorage.setItem(VOICE_PRIVACY_KEY, "1"); } catch {}
  };
  hint.querySelector(".archive-hint-btn").addEventListener("click", () => {
    record();
    voiceInputPref = "whisper";
    try { localStorage.setItem(VOICE_INPUT_KEY, "whisper"); } catch {}
    if (panelVoiceInput) panelVoiceInput.value = "whisper";
    showToast(t("voice.privacy.switched"));
    enterConvMode();
  });
  hint.querySelector(".recall-hint-btn").addEventListener("click", () => {
    record();
    enterConvMode();
  });
  messagesEl.appendChild(hint);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return true;
}

let toastTimer;
// { long: true } wraps the text and keeps it up longer — for instructions
// that a one-line toast would clip on a phone.
function showToast(msg, opts) {
  const long = !!(opts && opts.long);
  toast.textContent = msg;
  toast.classList.toggle("toast-long", long);
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), long ? 8000 : 3500);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

let _workingBytes = 0;
let _archiveBytes = 0;
let _contextTokens = 0;     // total input tokens from the last chat response
let _historyTokens = 0;     // history portion at last response = _contextTokens − memTokensAtThatTurn

function updateMemoryBadge(workingBytes) {
  _workingBytes = workingBytes;
  const TOKEN_CAP = 180000;
  const baseMemBytes = archiveMode === 1 ? workingBytes + _archiveBytes : workingBytes;
  const baseMemTokens = Math.round(baseMemBytes / 4);

  // A cold storage record loaded via "Use in chat" rides on every subsequent
  // chat turn until cleared, so it's an additional token cost we should show.
  // _historyTokens won't reflect it until after the first chat turn fires.
  const vaultBytes = pendingRecallContext ? pendingRecallContext.content.length : 0;
  const vaultTokens = Math.round(vaultBytes / 4);

  // Total = current live memory + pending vault context + last known history.
  // Toggling archive or loading a vault record recomputes immediately;
  // history stays grounded in the most recent real chat-turn measurement.
  const totalTokens = baseMemTokens + vaultTokens + _historyTokens;
  const pct = totalTokens / TOKEN_CAP;
  const pctLabel = Math.round(pct * 100) + "%";
  const color = pct >= 0.9 ? "var(--red)" : pct >= 0.7 ? "var(--amber)" : "var(--green)";
  const badge = document.getElementById("memory-badge");
  if (badge) {
    badge.textContent = t("everyday.badge-full", { pct: pctLabel });
    badge.style.color = color;
    const totalK = Math.round(totalTokens / 1000);
    const share = (n) => Math.round(n / TOKEN_CAP * 100);
    const parts = [t("tooltip.badge-part-memory", { n: share(baseMemTokens) })];
    if (vaultTokens > 0) parts.push(t("tooltip.badge-part-vault", { n: share(vaultTokens) }));
    if (_historyTokens > 0) parts.push(t("tooltip.badge-part-history", { n: share(_historyTokens) }));
    badge.title = parts.length === 1
      ? t("tooltip.badge-memory-only", { totalK, pct: pctLabel })
      : t("tooltip.badge-breakdown", { totalK, pct: pctLabel, parts: parts.join(" + ") });
    badge.setAttribute("aria-label", badge.title);
  }

  // Mirror the indicator into the conversation overlay
  const colorClass = pct >= 0.9 ? "red" : pct >= 0.7 ? "amber" : "";
  if (convCtxPct) {
    convCtxPct.textContent = pctLabel;
    convCtxPct.className = "conv-ctx-pct" + (colorClass ? " " + colorClass : "");
    const totalK  = Math.round(totalTokens / 1000);
    const share   = (n) => Math.round(n / TOKEN_CAP * 100);
    const parts   = [t("tooltip.badge-part-memory", { n: share(baseMemTokens) })];
    if (vaultTokens > 0) parts.push(t("tooltip.badge-part-vault", { n: share(vaultTokens) }));
    if (_historyTokens > 0) parts.push(t("tooltip.badge-part-history", { n: share(_historyTokens) }));
    const breakdown = parts.length > 1
      ? t("tooltip.badge-breakdown", { totalK, pct: pctLabel, parts: parts.join(" + ") })
      : t("tooltip.badge-memory-only", { totalK, pct: pctLabel });
    convCtxPct.title = breakdown + t("tooltip.conv-ctx-suffix");
  }
  if (convResetCtxBtn) {
    convResetCtxBtn.className = "conv-reset-ctx-btn" + (colorClass ? " " + colorClass : "");
  }
}

document.getElementById("memory-badge").addEventListener("click", () => {
  sendMessage("/diagnostics");
});

document.getElementById("deep-record-badge").addEventListener("click", () => {
  inputEl.value = "";
  inputEl.style.height = "auto";
  hideCmdSuggestions();
  sendMessage("/recall", false, true);
});

// The two header badges are spans acting as buttons: Enter or Space opens
// them too, for keyboards and screen readers.
for (const id of ["memory-badge", "deep-record-badge"]) {
  document.getElementById(id).addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.currentTarget.click(); }
  });
}

// ---- Android keyboard / Visual Viewport fix ----
// Keeps the preview overlay above the keyboard on Android Chrome
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    const keyboardHeight = window.innerHeight - window.visualViewport.height;
    previewOverlay.style.bottom = keyboardHeight > 0 ? `${keyboardHeight}px` : "";
  });
}

// ---- Reset Memory Modal ----

function updateResetBtn() {
  resetConfirmBtn.disabled = !(resetAccessKey.value.trim() && resetConfirmWord.value.toLowerCase() === "reset");
}

resetAccessKey.addEventListener("input", updateResetBtn);
resetConfirmWord.addEventListener("input", updateResetBtn);

resetCancelBtn.addEventListener("click", () => resetModal.classList.add("hidden"));

resetConfirmBtn.addEventListener("click", whileBusy(async () => {
  const key = resetAccessKey.value.trim();
  const newName = resetNewName.value.trim();
  resetConfirmBtn.disabled = true;
  resetConfirmBtn.textContent = t("everyday.resetting");
  resetError.classList.add("hidden");
  try {
    const res = await fetch(config.url + "/resetMemory", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Worker-Key": key,
        ...(session?.token ? { "X-Session-Token": session.token } : {}),
      },
      body: JSON.stringify(newName ? { newName } : {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!data.ok) throw new Error(data.error || "Reset failed.");
    resetModal.classList.add("hidden");
    localStorage.removeItem("whoszoo_welcomed");
    localStorage.removeItem("whoszoo_intro_seen");
    appendMessage("system", t("everyday.reset-done"));
    setTimeout(() => location.reload(), 1500);
  } catch (err) {
    resetError.textContent = errorText(err);
    resetError.classList.remove("hidden");
    resetConfirmBtn.disabled = false;
    resetConfirmBtn.textContent = t("modal.btn-reset-confirm");
  }
}));

// Attach a show/hide eye toggle to every passphrase input. Single-source helper
// so adding new password fields elsewhere is just an ID-list update — no HTML
// repetition. Tabindex -1 keeps tab order focused on the actual inputs.
function attachPasswordEye(input) {
  if (!input || input.dataset.eyeAttached) return;
  input.dataset.eyeAttached = "1";
  const wrap = document.createElement("div");
  wrap.className = "password-field";
  input.parentNode.insertBefore(wrap, input);
  wrap.appendChild(input);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.tabIndex = -1;
  btn.className = "password-eye";
  btn.setAttribute("aria-label", t("tooltip.show-passphrase"));
  btn.title = t("tooltip.show-passphrase");
  btn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
  btn.addEventListener("click", () => {
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.classList.toggle("showing", !showing);
    const label = t(showing ? "tooltip.show-passphrase" : "everyday.hide-passphrase");
    btn.title = label;
    btn.setAttribute("aria-label", label);
  });
  wrap.appendChild(btn);
}
// All password-type inputs across the app get the same SVG eye toggle — the
// canonical show/hide affordance. Backup-modal inputs (export/import/reset/
// access-key gate) and API-key inputs (anthropic/elevenlabs) used to
// have a separate text "show" button or no toggle at all; consolidated here
// so every secret field has the same look.
[
  "login-passphrase", "setup-passphrase", "setup-passphrase-confirm",
  "cp-current", "cp-new", "cp-confirm",
  "access-key-gate-input", "reset-access-key",
  "export-pw", "export-pw2", "import-pw",
  "apikey-anthropic", "apikey-elevenlabs",
].forEach(id => attachPasswordEye(document.getElementById(id)));

init();
