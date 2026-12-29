// WhosWhoZoo — Locale strings v1.8.13
// Supported: en (default), es, fr, hi
// Non-English strings are auto-translated and marked "// needs-review" until human-verified.
// Add new keys to "en" first; run lang-sync agent to propagate to other locales.

const LOCALES = {
  en: {
    // ---- Setup screen ----
    "setup.subtitle-new":       "Connect your memory to get started.",
    "setup.subtitle-recovery":  "Enter your Access Key to reset your passphrase.",
    "setup.privacy-note":       "Your notes are stored in your own private account — never used to train AI, and never sent to us.",
    "setup.label-worker-url":   "Worker URL",
    "setup.label-access-key":   "Access Key",
    "setup.label-access-key-hint": "(from setup)",
    "setup.label-passphrase":   "Choose a passphrase",
    "setup.label-confirm":      "Confirm passphrase",
    "setup.ph-worker-url":      "https://your-worker.workers.dev",
    "setup.ph-access-key":      "Paste your access key",
    "setup.ph-passphrase":      "At least 12 characters",
    "setup.ph-confirm":         "Confirm passphrase",
    "setup.btn-setup":          "Set Up",
    "setup.btn-setup-loading":  "Setting up…",
    "setup.link-how":           "How does this work? →",

    // ---- Login screen ----
    "login.subtitle-new-visitor": "WhosWhoZoo is a personal memory app — each user runs their own copy. Sign in if this is yours, or visit whoszoo.app to set up your own.",
    "login.subtitle-returning": "Welcome back. Enter your passphrase to continue.",
    "login.label-passphrase":   "Passphrase",
    "login.ph-passphrase":      "Enter your passphrase",
    "login.btn-unlock":         "Unlock",
    "login.btn-unlock-loading": "Unlocking…",
    "login.btn-biometric":      "Use fingerprint",
    "login.btn-forgot":         "Forgot passphrase? Use access key to reset →",

    // ---- Settings panel ----
    "settings.title":           "Settings",
    "settings.btn-back":        "← Back to app",
    "settings.btn-change-passphrase": "Change passphrase",
    "settings.btn-signout":     "Sign out",
    "settings.btn-help":        "Help & docs",
    // "Recommend … to a friend" anchors the object of the action outside the
    // user's own memory. Never shorten this to "Share" — that word is
    // overloaded in software (share access, share a file) and is the one most
    // likely to make someone wonder whether tapping it exposes their notes.
    "settings.btn-share":       "Recommend WhosWhoZoo to a friend",
    // Must NOT contain the URL: navigator.share() takes text and url as
    // separate fields and composes them, so an embedded link would appear
    // twice. The clipboard fallback appends SHARE_URL itself.
    // Leads with the concrete benefit, not the architecture — a cold recipient
    // decides in about five seconds and "your own account" means nothing to
    // them yet. Says "no subscription" rather than "$39": a number goes stale
    // across four locales in a shipped build, and quoting a price makes a
    // personal recommendation read like an ad.
    "settings.share-message":   "WhosWhoZoo — a personal memory app. I tell it things worth remembering — people, conversations, loose ends — and ask it later.",
    "settings.share-copied":    "Message copied — links to whoszoo.app",
    "settings.share-failed":    "Couldn't copy — the link is whoszoo.app",
    "settings.access-key-note": "Access Key can be rotated at <a href='https://whoszoo.app/setup' target='_blank' rel='noopener'>whoszoo.app/setup</a>",
    "settings.label-voice":        "Voice input",
    "settings.opt-auto":           "Auto",
    "settings.opt-whisper":        "Whisper (accurate)",
    "voice.privacy.body":          "🎙 One quick note before your first voice session: Auto mode is fast and free, but on Chrome and Edge it sends your clip to Google's speech service — not through your own Worker. Fine trade for everyday questions. Speaking about something confidential? Whisper routes the audio through your Worker to Cloudflare's AI service instead, which doesn't train on it or keep it — covered by Cloudflare's free daily allowance. Switch anytime in Settings → Voice input.",
    "voice.privacy.switch":        "🔒 Use Whisper instead",
    "voice.privacy.keep":          "⚡ Keep Auto",
    "voice.privacy.switched":      "Switched to Whisper",
    "settings.label-whisper-lang": "Voice language",
    "settings.label-autolock":     "Auto-lock",
    "settings.opt-never":       "Never",
    "settings.opt-on":          "On",
    "settings.opt-off":         "Off",
    "settings.label-cap":       "Daily spend cap",
    "settings.label-theme": "Appearance",
    "settings.opt-dark": "Dark",
    "settings.opt-light": "Light",
    "settings.opt-device": "Match my device",
    "settings.label-token-saver":  "Forget voice chats",
    "settings.hint-token-saver":   "Starts a fresh conversation each time you leave voice mode, which keeps replies cheaper. Your memory is not affected.",
    "settings.label-language":  "Language",
    "settings.toggle-advanced": "Advanced",
    "settings.toggle-apikeys":  "API Keys",
    "settings.label-worker-url-adv":  "Worker URL",
    "settings.hint-worker-url-adv":   "Only change this if you redeployed to a new address.",
    "settings.btn-test-save":         "Test & Save",
    "settings.btn-test-save-loading": "Testing…",
    "settings.hint-apikeys":    "Write-only — values are stored on your worker. Leave blank to keep the current key.",
    "settings.apikey-source-setup": "✓ Using key from setup",
    "settings.apikey-source-app":   "✓ Using key saved here",
    "voice.allowance-exhausted":   "Today's free Cloudflare voice allowance is used up. Replies continue as text, and voice input pauses until tomorrow — type instead.",
    "voice.ai-not-configured":     "Voice needs the Cloudflare AI connection. Run the update at whoszoo.app/setup to add it.",
    "voice.recording-kept":        "This journal recording couldn't be transcribed, so it has been kept. Save it below, then type it in or dictate it again later.",
    "voice.recording-download":    "⬇ Save recording",
    "voice.fallback-credits":      "Your ElevenLabs credits are used up, so replies use Asteria or Orion for now. Top up at elevenlabs.io, or choose Asteria or Orion in Settings.",
    "voice.fallback-error":        "ElevenLabs didn't answer, so this reply used Asteria or Orion instead.",
    "voice.credits-exhausted":     "Your ElevenLabs credits are used up, and today's free Cloudflare voice is used up too. Replies show as text until you top up at elevenlabs.io or the free allowance resets at midnight UTC.",
    "voice.unavailable":           "ElevenLabs didn't answer, and the free Cloudflare voice isn't available right now either. Replies show as text for now.",
    "voice.reload-needed":         "Voice mode needs a refresh — reload the page.",
    "settings.apikey-not-configured": "Not configured",
    "settings.apikey-btn-save":         "Save",
    "settings.apikey-btn-save-loading": "Saving…",
    "settings.apikey-btn-clear":         "Clear override",
    "settings.apikey-btn-clear-loading": "Clearing…",
    "settings.apikey-cleared":   "Cleared — using install key.",
    "settings.apikey-enter-value": "Enter a key value.",
    "settings.apikey-saved":     "Saved.",
    "settings.fingerprint-unavailable": "Fingerprint unlock",
    "settings.fingerprint-unavailable-badge": "not available on this browser",
    "settings.fingerprint-setup": "Set up fingerprint unlock",
    "settings.fingerprint-remove-badge": "✓ Remove",
    "settings.btn-install":         "Install to home screen",
    "settings.install-done-badge": "✓ Installed",
    "settings.install-retry":      "Not ready yet on this page — try reloading.",
    "settings.fingerprint-setup-loading": "Setting up…",

    // ---- Change passphrase sub-form ----
    "cp.label-current":  "Current passphrase",
    "cp.label-new":      "New passphrase",
    "cp.label-confirm":  "Confirm new passphrase",
    "cp.ph-current":     "Current passphrase",
    "cp.ph-new":         "At least 12 characters",
    "cp.ph-confirm":     "Confirm new passphrase",
    "cp.btn-update":     "Update passphrase",
    "cp.btn-back":       "← Back to settings",

    // ---- Installer link ----
    "install.get-title": "Get set up →",
    "install.get-sub":   "whoszoo.app — setup wizard, install guide, and how it works",

    // ---- Loading screen ----
    "loading.text": "Loading your memories...",

    // ---- Chat UI ----
    "chat.cold-storage-cleared": "Vault record cleared from context.",
    "chat.cleared":              "Chat cleared. Memory still loaded.",
    "chat.biometric-offer":      "Enable fingerprint unlock to sign in without typing your passphrase next time.",
    "chat.input-placeholder":    "Ask your memory...",
    "chat.attach-placeholder":   "Add instructions for the attached file...",
    "chat.last-login":           "Previous login: {time}",
    "chat.bulk-since-login":     "⚠ {count} data export/import since your last login: {actions}. If that wasn't you, change your passphrase now.",
    "security.method.passphrase":"passphrase",
    "security.method.biometric": "biometric",
    "security.method.setup":     "initial setup",
    "security.method.recovery":  "Access Key recovery",
    "security.method.failed":    "failed attempt",
    "security.method.export":    "encrypted export",
    "security.method.export-plain":"PLAIN-TEXT export",
    "security.method.import":    "import (memory overwritten)",
    "modal.reauth-title":        "Confirm it's you",
    "modal.reauth-desc":         "This creates or restores a complete copy of your memory. Enter your passphrase to continue.",
    "modal.reauth-ph":           "Enter your passphrase",
    "modal.reauth-wrong":        "Passphrase incorrect.",
    "chat.audit-ignored-time":   "· ignored {time}",
    "chat.photo-one-at-a-time":    "⚠ Please add photos one at a time — attach one image per message and ask me to save it.",
    "chat.photo-data-unavailable": "⚠ Photo data not available — please attach the photo and ask again.",
    "chat.photo-r2-required":      "⚠ Photos require R2 storage. See Help & docs → R2 setup — it's free on Cloudflare's free tier.",
    "chat.photo-upload-failed":    "⚠ Photo upload failed: {error}",
    "chat.photo-added":            "📷 Photo added to {name}'s record.",
    "chat.photo-saved-partial":    "⚠ Photo saved to storage but could not update {name}'s record: {error}. Manually add – Photo: {filename} to their ### Photos section.",
    "chat.photo-save-failed":      "⚠ Photo save failed: {error}",
    "chat.photo-zip-summary":      "ZIP exported — {done}/{total} photo(s) included.",
    "chat.photo-restore-progress": "Restoring photos ({done} of {total})…",
    "chat.photo-restore-all":      "{n} photo(s) restored",
    "chat.photo-restore-none":     "⚠ Photos not restored — R2 storage not configured on this worker",
    "chat.photo-restore-partial":  "{done}/{total} photo(s) restored (some failed)",
    "time.days-ago-one":         "1 day ago",
    "time.days-ago-many":        "{n} days ago",
    "time.hours-ago-one":        "1 hour ago",
    "time.hours-ago-many":       "{n} hours ago",
    "time.minutes-ago-one":      "1 minute ago",
    "time.minutes-ago-many":     "{n} minutes ago",
    "time.just-now":             "just now",

    // ---- Modals — Preview ----
    "modal.preview-title": "Memory Preview",
    "modal.btn-cancel":    "Cancel",
    "modal.btn-save":      "Save",

    // ---- Modals — Archive Review ----
    "modal.archive-title":      "Archive Review",
    "modal.btn-archive-cancel": "Cancel",
    "modal.btn-archive-confirm": "Archive Selected ({n})",

    // ---- Modals — Vault Review ----
    "modal.deep-title":      "Vault Review",
    "modal.btn-deep-cancel": "Cancel",
    "modal.btn-deep-confirm": "Move to the Vault ({n})",

    // ---- Modals — Compact Review ----
    "modal.compact-title":      "Compact Review",
    "modal.btn-compact-cancel": "Cancel",
    "modal.btn-compact-confirm": "Compact Selected ({n})",
    "compact.tally-one":        "1 preview loaded · est. ¢{cost}",
    "compact.tally-many":       "{n} previews loaded · est. ¢{cost}",

    // ---- Modals — Edit ----
    "modal.edit-title":      "Edit Record",
    "modal.btn-edit-cancel": "Cancel",
    "modal.btn-edit-save":   "Save",
    "modal.btn-edit-delete": "Delete record",
    "modal.btn-move":        "Move",

    // ---- Modals — Delete ----
    "modal.delete-title":       "Delete Record",
    "modal.delete-warning":     "This permanently removes the record from memory. Cannot be undone.",
    "modal.delete-confirm-hint": "Type delete to confirm",
    "modal.delete-ph":          "Type \"delete\" to confirm",
    "modal.btn-delete-cancel":  "Cancel",
    "modal.btn-delete-confirm": "Delete",

    // ---- Modals — Access Key Gate ----
    "modal.btn-access-cancel": "Cancel",
    "modal.btn-access-confirm": "Continue",

    // ---- Modals — Export Zip ----
    "modal.export-zip-title":        "Export Plain Text Files",
    "modal.export-zip-confirm-hint": "Type unencrypted to confirm you understand.",
    "modal.export-zip-ph":           "Type \"unencrypted\" to confirm",
    "modal.btn-export-zip-cancel":   "Cancel",
    "modal.btn-export-zip-confirm":  "Download Zip",

    // ---- Modals — Reset ----
    "modal.reset-title":       "Reset Memory System",
    "modal.reset-confirm-hint": "Type reset to confirm",
    "modal.reset-ph":          "Type \"reset\" to confirm",
    "modal.reset-name-hint":   "New name for this system",
    "modal.reset-name-ph":     "First name",
    "modal.btn-reset-cancel":  "Cancel",
    "modal.btn-reset-confirm": "Reset Memory",

    // ---- Modals — Export Backup ----
    "modal.export-title":       "Export Memory Backup",
    "modal.export-ph-pw":       "Password",
    "modal.export-ph-pw2":      "Confirm password",
    "modal.btn-export-cancel":  "Cancel",
    "modal.btn-export-confirm": "Export",
    "modal.export-include-photos":      "Include photos",
    "modal.export-include-photos-hint": "Uncheck for a smaller file — your photos stay safe in R2.",

    // ---- Modals — Import Backup ----
    "modal.import-title":       "Import Memory Backup",
    "modal.import-ph-pw":       "Backup password",
    "modal.btn-import-cancel":  "Cancel",
    "modal.btn-import-decrypt": "Decrypt",
    "modal.btn-import-back":    "← Back",
    "modal.btn-import-cancel2": "Cancel",
    "modal.btn-import-confirm": "Overwrite Memory",

    // ---- Drop overlay ----
    "drop.label": "Drop file to attach",
    "drop.sub":   "Images · PDF · TXT",

    // ---- Toast messages ----
    "toast.fill-worker-key":          "Please fill in the Worker URL and access key.",
    "toast.passphrase-too-short":     "Passphrase must be at least 12 characters.",
    "toast.passphrase-mismatch":      "Passphrases don't match.",
    "toast.enter-passphrase":         "Enter your passphrase.",
    "toast.no-passphrase-set":        "No passphrase set yet. Use access key to set up.",
    "toast.incorrect-passphrase":     "Incorrect passphrase.",
    "toast.connection-failed":        "Could not reach server — check your connection.",
    "toast.worker-fetch-failed":      "Could not reach worker — check the URL.",
    "error.offline": "You're offline — your message wasn't sent.",
    "error.network": "Couldn't reach your memory. Check your connection and try again.",
    "error.busy": "Claude is busy right now. Try again in a moment.",
    "error.cap": "You've reached today's spend limit. You can raise it in Settings.",
    "error.memory-full": "Your memory is too big to send in one go. Turn 📦 Archive off, or move older records to the vault with /deep-review.",
    "error.reply-cut": "That answer was too long and got cut off. If you were saving something long, send it in two or three parts.",
    "error.session-ended": "Your session ended — unlock to continue.",
    "error.generic": "Something went wrong — your message wasn't sent.",
    "error.btn-retry": "Try again",
    "error.btn-settings": "Open Settings",
    "error.btn-details": "Details",
    "error.short.offline": "you're offline",
    "error.short.network": "couldn't reach your memory — check your connection",
    "error.short.busy": "Claude is busy — try again in a moment",
    "error.short.cap": "today's spend limit is reached (Settings → Daily spend cap)",
    "error.short.session-ended": "your session ended — unlock and try again",
    "error.short.generic": "something went wrong",
    "toast.worker-url-saved":         "Worker URL saved.",
    "toast.url-empty":                "URL cannot be empty.",
    "toast.url-unreachable":          "Can't reach that URL. Check the address and try again.",
    "toast.fingerprint-enabled":      "Fingerprint unlock enabled.",
    "toast.fingerprint-removed":      "Fingerprint unlock removed.",
    "toast.fingerprint-remove-failed":"Could not remove biometric. Try again.",
    "toast.current-passphrase-required": "Enter your current passphrase.",
    "toast.new-passphrase-too-short": "New passphrase must be at least 12 characters.",
    "toast.new-passphrase-mismatch":  "New passphrases don't match.",
    "toast.nothing-to-copy":          "Nothing to copy.",
    "toast.conversation-copied":      "Conversation copied.",
    "toast.copy-failed":              "Copy failed — try selecting manually.",
    "toast.context-reset":            "Fresh start — memory still loaded.",
    "toast.mic-denied":               "Microphone access denied.",
    "toast.transcription-failed":     "Transcription failed — try again, or type your message instead.",
    "toast.max-attachments":          "Max {n} attachments per message.",
    "toast.attach-add-instructions":  "Add instructions for the attached file before sending.",
    "toast.archive-on":               "Filing cabinet on — older records included in chat and search.",
    "toast.archive-off":              "Filing cabinet off — active memory only.",
    "toast.autolock-disabled":        "Auto-lock disabled.",
    "toast.autolock-set":             "Auto-lock set to {label}.",
    "toast.cap-disabled":             "Daily spend cap disabled.",
    "toast.cap-set":                  "Daily spend cap set to ${n}/day.",
    "toast.cap-save-failed":          "Couldn't save cap: {error}",
    "toast.model-sonnet":             "Switched to Thorough (smarter, costs more)",
    "toast.model-haiku":              "Switched to Quick (lower cost)",
    "toast.voice-switched":           "Voice: {name}",
    "toast.voice-input-set":          "Voice input: {label}",
    "toast.photo-delete-failed":      "Could not delete photo: {error}",
    "cmd.desc.archive":                    "move a record to archive (fuzzy search)",
    "cmd.desc.archive-review":             "AI suggests archive candidates · add [file] [deep] [context]",
    "cmd.desc.archive-review-ignored":     "view and un-ignore dismissed archive suggestions",
    "cmd.desc.deep":                       "move a record to the vault (rarely accessed tier)",
    "cmd.desc.deep-review":                "AI suggests vault candidates from long-term tier",
    "cmd.desc.deep-review-ignored":        "view and un-ignore dismissed deep-review suggestions",
    "cmd.desc.audit":                      "scan memory for integrity issues (quick scan, free)",
    "cmd.desc.audit-deep":                 "+ AI-assisted near-duplicate and name-mismatch detection (~3¢)",
    "cmd.desc.audit-ignored":              "view and un-ignore dismissed audit findings",
    "cmd.desc.restore":                    "restore a record from archive or the vault back to active",
    "cmd.desc.cls":                        "clear visible chat AND reset Claude's context (drops conversation history)",
    "cmd.desc.compact":                    "compact a specific record — choose Normal/Medium/High in the preview",
    "cmd.desc.compact-review":             "surface verbose records across all four files",
    "cmd.desc.compact-review-people":      "surface verbose people.md records",
    "cmd.desc.compact-review-loops":       "surface verbose loops.md records",
    "cmd.desc.compact-review-fragments":   "surface verbose fragments.md records",
    "cmd.desc.compact-review-reflections": "surface verbose reflections.md records",
    "cmd.desc.browse-people":              "list all people.md records sorted by size",
    "cmd.desc.browse-loops":               "list all loops.md records sorted by size",
    "cmd.desc.browse-fragments":           "list all fragments.md records sorted by size",
    "cmd.desc.browse-reflections":         "list all reflections.md records sorted by size",
    "cmd.desc.browse-archive-people":      "list archived people sorted by size",
    "cmd.desc.browse-archive-loops":       "list archived loops sorted by size",
    "cmd.desc.browse-archive-fragments":   "list archived fragments sorted by size",
    "cmd.desc.browse-archive-reflections": "list archived reflections sorted by size",
    "cmd.desc.browse-cold-people":         "list vault people sorted by size",
    "cmd.desc.browse-cold-loops":          "list vault loops sorted by size",
    "cmd.desc.browse-cold-fragments":      "list vault fragments sorted by size",
    "cmd.desc.browse-cold-reflections":    "list vault reflections sorted by size",
    "cmd.desc.costs":                      "show today's and weekly Claude API cost estimate",
    "cmd.desc.delete":                     "permanently delete a record (requires typing delete)",
    "cmd.desc.diagnostics":                "system health: memory sizes, cost log, voice allowance, errors",
    "cmd.desc.security":                   "show recent login history (location, device, method)",
    "cmd.desc.edit":                       "edit a record directly (fuzzy search)",
    "cmd.desc.export":                     "download an encrypted backup of all memory files",
    "cmd.desc.export-plain":               "download a plain-text zip of all memory files (unencrypted)",
    "cmd.desc.help":                       "show available commands",
    "cmd.desc.import":                     "restore memory files from an encrypted backup or a plain-text zip",
    "cmd.desc.journal":                    "polish and save a journal entry to reflections.md",
    "cmd.desc.journal-flush":              "move journal entries older than 60 days to archive (add a number to override)",
    "cmd.desc.memory-game":                "start a people memory quiz",
    "cmd.desc.mnemonic":                   "[name] to generate · [name: your text] to save your own",
    "cmd.desc.l":                          "lock the app immediately",
    "cmd.desc.r":                          "drop conversation history (chat scroll stays · memory files stay loaded)",
    "cmd.desc.recall":                     "browse vault headings · ¢ with a search term",
    "cmd.desc.references":                 "find all records that mention a name or topic",
    "cmd.desc.import-contacts":             "import contacts from a .vcf (vCard) or .csv file — creates people.md records",
    "cmd.desc.reset":                      "wipe all memory files to blank templates (requires Access Key)",
    "cmd.desc.transfer":                   "send this conversation to your other device (picked up within 12 hours)",
    "transfer.sent":                       "📲 Sent. Open WhosWhoZoo on your other device to pick it up (kept for 12 hours).",
    "transfer.nothing":                    "Nothing to transfer yet — this conversation is empty.",
    "transfer.too-large":                  "This conversation is too long to transfer. Try again after a fresh start (/r).",
    "transfer.failed":                     "Couldn't send the conversation — check your connection and try again.",
    "transfer.photo-note":                 "📷 Photo attached on the other device",
    "transfer.card":                       "📲 Conversation from your {device} · {age}",
    "transfer.from.computer":              "computer",
    "transfer.from.phone":                 "phone",
    "transfer.from.tablet":                "tablet",
    "transfer.open":                       "Open",
    "transfer.not-now":                    "Not now",
    "transfer.continued":                  "Continued from your {device} · sent {age}",
    "transfer.gone":                       "That conversation isn't waiting any more — it was opened elsewhere or expired.",
    "transfer.open-failed":                "Couldn't open the conversation — check your connection and tap Open again.",
    "transfer.age.now":                    "just now",
    "transfer.age.min":                    "{n} min ago",
    "transfer.age.h":                      "{n} h ago",
    "tooltip.apikey-save":     "Write-only — once saved the value cannot be read back",
    "tooltip.apikey-clear":    "Removes your saved key and reverts to the key set during installation",
    "tooltip.deep-badge":      "Vault — tap to browse",
    "tooltip.cls-btn":         "Tap: clear chat (/cls) · Long-press: fresh start (/r)",
    "tooltip.copy-chat":       "Copy conversation",
    "tooltip.model-btn":       "Tap to switch model",
    "tooltip.archive-btn":     "Tap to include archive files in chat and search",
    "archive.label.off":       "📦 Archive: OFF",
    "archive.label.on":        "📦 Archive: ON",
    "archive.tip.off":         "Archive OFF — active memory only. Tap to include older archived records in chat and search.",
    "archive.tip.on":          "Archive ON — older records included in chat. Each message costs a little more. Tap to turn off.",
    "header.context-reset":    "↺ Fresh start",
    "tooltip.vault-clear":     "Remove vault record from context",
    "tooltip.attach-btn":      "Attach file",
    "tooltip.conv-btn":        "Conversation Mode",
    "tooltip.conv-reset-ctx":  "Start a fresh conversation — your memory stays loaded",
    "tooltip.conv-voice":      "Tap to cycle voices",
    "tooltip.conv-archive":    "Tap to include archive files in chat",
    "tooltip.conv-transfer":   "Send this conversation to your other device",
    "tooltip.conv-mute":       "Mute mic",
    "tooltip.find-prev":       "Previous match",
    "tooltip.find-next":       "Next match",
    "tooltip.photo-prev":      "Previous photo",
    "tooltip.photo-next":      "Next photo",
    "tooltip.conv-discard":    "Discard last chunk",
    "tooltip.conv-finish":     "Finish journaling",
    "conv.discard":            "↺ Discard",
    "conv.finish":             "✓ Finish",
    "conv.exit":               "✕ Exit",
    "conv.recording-journal":  "Recording journal",
    "conv.keep-going":         "Keep Going",
    "conv.exit-anyway":        "Exit Anyway",
    "conv.label.idle":         "Tap to chat · Hold to journal",
    "conv.label.listening":    "Listening...",
    "conv.label.starting":     "Starting...",
    "conv.label.recording":    "Recording...",
    "conv.label.thinking":     "Thinking...",
    "conv.label.speaking":     "Tap orb to interrupt",
    "conv.label.hold-to-record":  "Hold orb to record · Tap Finish when done",
    "conv.label.chunks-ready":    "Hold for more · Tap chunk to select · Tap again to edit",
    "conv.label.paused":          "Tap orb to chat  •  Hold to journal",
    "conv.label.muted":           "Muted  •  ↺ to discard",
    "conv.label.muted-listening":  "Muted — tap 🎤 to listen",
    "conv.transcript.muted-not-sent": "Muted — not sent",
    "conv.tap-to-hear":           "🔊 Tap to hear the reply",
    "conv.label.captured":        "Tap orb to send  •  ↺ discard",
    "conv.label.discarded":       "Discarded",
    "conv.exit-msg-default":      "Exit journal? Your dictation will be lost.",
    "conv.exit-msg-one":          "Exit journal? Your 1 recorded chunk will be lost.",
    "conv.exit-msg-many":         "Exit journal? Your {n} recorded chunks will be lost.",
    "conv.chunks-resume-one":     "1 chunk · Hold for more",
    "conv.chunks-resume-many":    "{n} chunks · Hold for more",
    "tooltip.modal-close":     "Close",
    "tooltip.voice-unsupported":"Voice not supported in this browser",
    "tooltip.sort-name":       "Sort by name",
    "tooltip.sort-size":       "Sort by size",
    "tooltip.cache-hit":       "Your memory was already loaded, so this reply cost about 90% less",
    "tooltip.cache-miss":      "First reply of this session — your memory was loaded, so the next replies will cost much less",
    "tooltip.dismiss":         "Dismiss",
    "update.ready":            "A new version is ready. Refreshing starts a fresh chat; your notes are safe.",
    "update.btn":              "Refresh",
    "update.attached":         "Send or remove your attachment first.",
    "install.banner":          "Add WhosWhoZoo to your home screen for quicker access.",
    "install.btn":             "Install",
    "install.ios-steps":       "To install: tap Share, then “Add to Home Screen”.",
    "tooltip.audit-ignore":    "Won't show in future audits.",
    "tooltip.skip-suggest":    "Never suggest again",
    "tooltip.delete-chunk":    "Delete this chunk",
    "tooltip.remove":          "Remove",
    "tooltip.photo-delete":    "Delete photo",
    "tooltip.photo-chip":      "View {name}'s photos",
    "tooltip.show-passphrase": "Show passphrase",
    "tooltip.stop-btn":          "Stop generating",
    "tooltip.send":              "Send",
    "tooltip.model-sonnet":      "Thorough — smarter, more careful answers (Claude Sonnet). About 5× the cost per message. Tap for Quick.",
    "tooltip.model-haiku":       "Quick — fast and low cost (Claude Haiku). Best for everyday questions. Tap for Thorough on harder ones.",
    "tooltip.badge-memory-only": "{pct} full — your memory takes up {pct} of what Claude can read in one message",
    "tooltip.badge-breakdown":   "{pct} full — of what Claude can read in one message: {parts}",
    "tooltip.badge-part-memory": "memory {n}%",
    "tooltip.badge-part-vault":  "vault record {n}%",
    "tooltip.badge-part-history":"this chat {n}%",
    "tooltip.conv-ctx-suffix":   " — tap ↺ Fresh start if replies feel slow or incomplete",

    // ---- Daily brief (open loops at session start) ----
    "brief.header":              "📋 Open loops — {summary}",
    "brief.part-overdue":        "{n} overdue",
    "brief.part-due-today":      "{n} due today",
    "brief.part-due-week":       "{n} due this week",
    "brief.part-open-tasks":     "{n} with open tasks",
    "brief.part-new":            "{n} open",
    "brief.badge-overdue":       "⚠ overdue ({date})",
    "brief.badge-due-today":     "• due today",
    "brief.badge-due-date":      "• due {date}",
    "brief.badge-open-tasks":    "• open tasks",
    "brief.badge-new":           "• open",
    "brief.toast-load-failed":   "Couldn't load loop",
    "brief.toast-open-failed":   "Couldn't open loop",
    "brief.hint":                "Tap to open · or say \"close my [loop name] loop\"",
    "since.title":               "Since last time",
    "since.view":                "View",
    "since.history":             "History",
    "since.hide":                "Hide",
    "since.tidy":                "Tidy up",
    "since.more":                "Learn more",
    "everyday.journal-restore-one": "A journal session from {n} minute ago was interrupted. Restore it?",
    "everyday.journal-restore-many": "A journal session from {n} minutes ago was interrupted. Restore it?",
    "everyday.journal-restore-btn": "Restore session",
    "everyday.journal-discard-btn": "Discard",
    "everyday.journal-restored": "Journal session restored — open conversation mode to continue.",
    "everyday.lock-write-cancelled": "A pending memory update was cancelled by the inactivity lock. Ask again after unlocking.",
    "everyday.signout-confirm": "Sign out of WhosWhoZoo?",
    "everyday.cp-updating": "Updating…",
    "everyday.bio-offer": "Enable fingerprint unlock to sign in without typing your passphrase next time.",
    "everyday.bio-enable": "Enable fingerprint",
    "everyday.bio-skip": "Not now",
    "everyday.loading-starting": "Starting up...",
    "everyday.loading": "Loading...",
    "everyday.loading-ready": "Ready.",
    "everyday.loading-expired": "Session expired. Tap to sign in again.",
    "everyday.loading-failed": "Could not load memories: {error}. Tap to retry.",
    "everyday.history-recent": "Recent",
    "everyday.conflict-reload": "Reload record",
    "everyday.conflict-dismiss": "Dismiss",
    "everyday.context-reset-btn": "Reset (/r)",
    "everyday.context-warning": "{n} exchanges in · a fresh start would make replies cheaper and faster.",
    "everyday.divider-label": "✓ Fresh start",
    "everyday.divider-text": "Claude only sees messages below this point.",
    "everyday.welcome-title": "Who's in your zoo?",
    "everyday.welcome-sub": "Tell me about the people in your life — then ask me anything about them.",
    "everyday.welcome-starter-1": "I just met [Name] at [place], they work at [company]",
    "everyday.welcome-starter-2": "Add a fragment: [something quick to remember]",
    "everyday.welcome-starter-3": "What do I know about [Name]?",
    "everyday.preview-new": "NEW RECORD → {file}",
    "everyday.preview-add": "ADD TO → {file} › {section}",
    "everyday.preview-reopen": "REOPEN LOOP → {file}",
    "everyday.preview-update": "UPDATE → {file} › {section}",
    "everyday.preview-photo": "ADD PHOTO → {name}",
    "everyday.preview-count": "{i} of {n}",
    "everyday.preview-photo-unavailable": "Photo preview not available.",
    "everyday.view-record": "View record →",
    "everyday.open-record-failed": "Could not open record.",
    "everyday.unknown-write-action": "⚠ Unrecognized write action \"{action}\" — nothing was saved. Ask again.",
    "everyday.open-loop": "Open existing loop →",
    "everyday.load-failed": "Could not load content.",
    "everyday.deleted": "Deleted: \"{section}\" from {file}.",
    "everyday.delete-failed": "Delete failed: {error}",
    "everyday.photo-r2-failed": "Photo reference removed, but the stored image couldn't be deleted ({error}). Run /audit deep to clean up.",
    "everyday.photo-not-image": "Please select an image file.",
    "everyday.photo-heic": "HEIC photos aren't supported — retake as JPEG or convert first.",
    "everyday.photo-too-large": "Photo too large — maximum 10 MB.",
    "everyday.photo-ref-failed": "Could not save photo reference: {error}",
    "everyday.photo-attach-failed": "Photo attach failed: {error}",
    "everyday.saving": "Saving...",
    "everyday.reload-failed": "Reload failed.",
    "everyday.reload-failed-detail": "Reload failed: {error}",
    "everyday.saved": "\"{title}\" saved.",
    "everyday.still-there": "Still there? Checking in...",
    "everyday.transcribing": "Transcribing…",
    "everyday.saving-journal": "Saving journal...",
    "everyday.exporting": "Exporting…",
    "everyday.export-done": "Backup exported: {file}\n⚠ Store your password safely — there is no recovery if you lose it.",
    "everyday.verifying": "Verifying…",
    "everyday.verify-failed": "Verification failed: {error}",
    "everyday.decrypting": "Decrypting…",
    "everyday.zip-building": "Building zip…",
    "everyday.zip-done": "Exported: {file}\nContains 12 plain-text .md files — keep this file in a secure location.",
    "everyday.zip-failed": "Export failed: {error}",
    "everyday.importing": "Importing…",
    "everyday.import-done": "Import complete — {n} files restored{photos}.\nReloading your memories…",
    "everyday.resetting": "Resetting…",
    "everyday.reset-done": "Memory system reset. Reloading…",
    "everyday.hide-passphrase": "Hide passphrase",
    "everyday.polish-failed": "Couldn't polish entry: {error}",
    "everyday.journal-not-saved": "Journal entry wasn't saved — Claude didn't generate a write proposal. Try /journal to start a new entry, or type more detail into the chat and ask it to save.",
    "everyday.hint-archive": "📦 Search archive?",
    "everyday.hint-cold": "🔐 Search the vault?",
    "everyday.write-cut-off": "⚠ A memory update was proposed but the response was cut off before it could be parsed. Nothing was saved. Try asking again.",
    "everyday.write-parse-skipped": "⚠ {n} of {total} proposed update(s) could not be parsed and were skipped.",
    "everyday.settings-advanced": "Advanced",
    "everyday.settings-api-keys": "API Keys",
    "everyday.opt-1min": "1 min",
    "everyday.opt-5min": "5 min",
    "everyday.opt-15min": "15 min",
    "everyday.opt-30min": "30 min",
    "everyday.opt-1hour": "1 hour",
    "everyday.opt-cap-1": "$1/day",
    "everyday.opt-cap-2": "$2/day",
    "everyday.opt-cap-5": "$5/day",
    "everyday.opt-cap-10": "$10/day",
    "everyday.md-reference": "Markdown reference →",
    "everyday.close-loop": "✓ Close Loop",
    "everyday.reopen": "↩ Reopen",
    "everyday.closing": "Closing…",
    "everyday.reopening": "Reopening…",
    "everyday.delete-type-html": "Type <strong>delete</strong> to confirm",
    "everyday.delete-title-ph": "Type \"{section}\" to confirm",
    "everyday.delete-type-title-html": "Type <strong>{section}</strong> to confirm",
    "everyday.zip-desc-html": "Downloads all 12 memory files as individual <strong>.md</strong> files inside a <strong>.zip</strong>. These are plain text — readable in any text editor.",
    "everyday.zip-warning-html": "⚠ This file is <strong>not encrypted</strong>. Anyone who gets access to it can read everything in your memory. Do not store it in an unsecured location.",
    "everyday.zip-type-html": "Type <strong>unencrypted</strong> to confirm you understand.",
    "everyday.include-photos": "Include photos",
    "everyday.reset-warning-html": "⚠ This permanently erases all 12 memory files and replaces them with blank templates. <strong>This cannot be undone.</strong> Export a backup first if you want to preserve anything.",
    "everyday.reset-access-key-html": "Access Key <span class=\"settings-label-hint\">(from installation)</span>",
    "everyday.reset-access-ph": "Paste your Access Key",
    "everyday.reset-type-html": "Type <strong>reset</strong> to confirm",
    "everyday.reset-name-html": "New name for this system <span class=\"settings-label-hint\">(optional — leave blank to keep current)</span>",
    "everyday.export-desc-html": "All 12 memory files will be encrypted and downloaded as a <strong>.whoszoo</strong> file. Store your password safely — there is no recovery if you lose it.",
    "everyday.export-photos-hint": "Uncheck for a smaller file — your photos stay safe in your app.",
    "everyday.import-warning": "⚠ This will permanently overwrite your current memory files. There is no undo.",
    "everyday.import-type-html": "Type <strong>overwrite</strong> to confirm",
    "everyday.import-confirm-ph": "Type \"overwrite\" to confirm",
    "everyday.delete-warn-archive": "⚠ Archived record — no restore path if deleted",
    "everyday.delete-warn-cold": "⚠ Vault record — no restore path if deleted",
    "everyday.loop-closed": "Loop closed ✓",
    "everyday.loop-reopened": "Loop reopened",
    "tidy.archive-ignored-title": "Archive ignored",
    "tidy.deep-ignored-title": "Vault ignored",
    "tidy.audit-ignored-title": "Audit ignored",
    "tidy.archive-ignored-empty": "Nothing dismissed yet. Use /archive-review and tap Skip on any candidate to add it here.",
    "tidy.deep-ignored-empty": "Nothing dismissed yet. Use /deep-review and tap Skip on any candidate to add it here.",
    "tidy.audit-ignored-empty": "Nothing dismissed yet. Use /audit, then tap Ignore on any finding to add it here.",
    "tidy.ignored-count-one": "{title} (1 entry)",
    "tidy.ignored-count-many": "{title} ({n} entries)",
    "tidy.auto-pruned": " · auto-pruned {n} ghost entries",
    "tidy.ignored-load-failed": "Couldn't load the ignored list: {error}",
    "tidy.unignore": "Un-ignore",
    "tidy.removed": "Removed",
    "tidy.unignore-failed": "Could not un-ignore: {error}",
    "tidy.prune-ghosts": "Prune ghosts",
    "tidy.pruned-kept": "Pruned {n} ghost entries · {kept} remaining.",
    "tidy.pruned": "Pruned {n} ghost entries.",
    "tidy.prune-failed": "Prune failed: {error}",
    "tidy.analyzing": "Analyzing {label}...",
    "tidy.analyzing-cold": "Analyzing {label} for vault candidates...",
    "tidy.label-all-files": "all memory files",
    "tidy.label-all-archive": "all archive files",
    "tidy.label-deep": "deep",
    "tidy.no-archive-candidates": "No archive candidates found.",
    "tidy.review-running": "Still working on that review. The results will appear here when it is done.",
    "tidy.no-cold-candidates": "No vault candidates found.",
    "tidy.archive-review-failed": "Archive review failed: {error}",
    "tidy.deep-review-failed": "Vault review failed: {error}",
    "tidy.candidates-found-one": "1 candidate found — scroll to review all before selecting",
    "tidy.candidates-found-many": "{n} candidates found — scroll to review all before selecting",
    "tidy.candidates-left-one": "1 candidate — scroll to review all before selecting",
    "tidy.candidates-left-many": "{n} candidates — scroll to review all before selecting",
    "tidy.select-all": "{file} — select all {n}",
    "tidy.view": "View",
    "tidy.hide": "Hide",
    "tidy.skip": "Skip",
    "tidy.loading": "Loading...",
    "tidy.archiving-one": "Archiving 1 item...",
    "tidy.archiving-many": "Archiving {n} items...",
    "tidy.archived-list": "Archived: {list}",
    "tidy.failed-list": "⚠ Failed: {list}",
    "tidy.archive-failed": "Archive failed: {error}",
    "tidy.moving-cold-one": "Moving 1 item to the vault...",
    "tidy.moving-cold-many": "Moving {n} items to the vault...",
    "tidy.moved-cold-list": "Moved to the vault: {list}.",
    "tidy.cold-tutorial-one": " Use /recall to find it or /restore to bring it back. The 🔐 badge in the header shows your vault count and browses all records when tapped.",
    "tidy.cold-tutorial-many": " Use /recall to find them or /restore to bring any back. The 🔐 badge in the header shows your vault count and browses all records when tapped.",
    "tidy.cold-move-hiccup": "⚠ {names} was not moved — nothing was changed or lost. This is a temporary storage hiccup (Cloudflare KV occasionally lags on a write verify). Run /deep again and select it — it will go through.",
    "tidy.error-detail": " Error detail: {detail}",
    "tidy.cold-move-failed": "Vault move failed: {error}",
    "tidy.searching": "Searching for \"{query}\"...",
    "tidy.searching-incl-archive": "Searching for \"{query}\" (including archive)...",
    "tidy.searching-archived": "Searching all archived tiers for \"{query}\"...",
    "tidy.searching-all-tiers": "Searching for \"{query}\" in all tiers...",
    "tidy.no-archived-match": "No archived heading matches \"{query}\". Try /references {query} to search content.",
    "tidy.no-heading": "No record heading matches \"{query}\". Try /references {query} to search content.",
    "tidy.no-heading-archive": "No record heading matches \"{query}\". For content search try /references {query} · for criteria-based review try /archive-review fragments deep {query}",
    "tidy.no-heading-content": "No record heading matches \"{query}\". Try /references {query} to search record content.{hint}",
    "tidy.archive-hint": " · enable 📦 Archive to include older records, or use /recall to search the vault",
    "tidy.fallback-note": " (no heading match — showing content matches)",
    "tidy.found-restore-one": "Found 1 match for \"{query}\". Tap it to restore to active memory:",
    "tidy.found-restore-many": "Found {n} matches for \"{query}\". Tap one to restore to active memory:",
    "tidy.found-archive-one": "Found 1 match for \"{query}\"{note}. Tap it to archive:",
    "tidy.found-archive-many": "Found {n} matches for \"{query}\"{note}. Tap one to archive:",
    "tidy.found-cold-one": "Found 1 match for \"{query}\". Tap it to move to the vault:",
    "tidy.found-cold-many": "Found {n} matches for \"{query}\". Tap one to move to the vault:",
    "tidy.found-compact": "Found {n} matches for \"{query}\"{note}. Tap one to compact:",
    "tidy.found-edit": "Found {n} matches for \"{query}\"{note}. Tap one to edit:",
    "tidy.found-delete": "Found {n} matches for \"{query}\"{note}. Tap one to delete:",
    "tidy.tier-active": "ACTIVE",
    "tidy.tier-archive": "ARCHIVE",
    "tidy.tier-cold": "VAULT",
    "tidy.tier-cold-storage": "VAULT",
    "tidy.restore-to-file": "Restore to {file}?",
    "tidy.restore": "Restore",
    "tidy.from-cold": "the vault",
    "tidy.from-archive": "archive",
    "tidy.restored-from": "Restored \"{section}\" from {from} → {to}. It is now in your active memory and will be included in all chats.",
    "tidy.restore-failed": "Restore failed: {error}",
    "tidy.unknown-error": "unknown error",
    "tidy.search-failed": "Search failed: {error}",
    "tidy.move-to-file": "Move to {file}?",
    "tidy.archive-btn": "Archive",
    "tidy.archived-from": "Archived \"{section}\" from {file}.",
    "tidy.move-to-cold-q": "Move to the vault?",
    "tidy.move-to-cold-btn": "Move to the Vault",
    "tidy.moved-to-cold": "Moved \"{section}\" to the vault.{tutorial}",
    "tidy.move-failed": "Move failed: {error}",
    "tidy.searching-refs": "Searching all records for references to \"{query}\"...",
    "tidy.searching-refs-archive": "Searching all records for references to \"{query}\" (including archive)...",
    "tidy.no-mentions": "No records mention \"{query}\".{hint}",
    "tidy.found-mentions-one": "Found 1 record mentioning \"{query}\":",
    "tidy.found-mentions-many": "Found {n} records mentioning \"{query}\":",
    "tidy.browsing": "Browsing {tier} › {file}…",
    "tidy.browse-empty": "{tier} › {file} is empty.",
    "tidy.browse-count-one": "{tier} › {file} — 1 record",
    "tidy.browse-count-many": "{tier} › {file} — {n} records",
    "tidy.browse-failed": "Browse failed: {error}",
    "tidy.could-not-load-record": "Could not load record.",
    "tidy.load-failed": "Load failed: {error}",
    "tidy.restore-q": "Restore \"{section}\" to {file}?",
    "tidy.to-active": "→ Active",
    "tidy.to-archive": "→ Archive",
    "tidy.to-cold": "→ Vault",
    "tidy.restored-to-active-arrow": "Restored \"{section}\" → active memory.",
    "tidy.restored-to-archive-arrow": "Restored \"{section}\" → archive.",
    "tidy.col-name": "Name",
    "tidy.col-size": "Size",
    "tidy.browse-usage": "Usage: /browse [archive|cold] <people|loops|fragments|reflections>\n\nExamples: /browse people · /browse archive loops · /browse cold fragments\n\nTip: type /browse and use ↑/↓ arrows to pick from the list.",
    "tidy.could-not-load-content": "(Could not load record content.)",
    "tidy.delete": "Delete",
    "tidy.restore-to-active-opt": "Restore to active",
    "tidy.restore-to-archive-opt": "Restore to archive",
    "tidy.use-in-chat": "Use in chat",
    "tidy.restore-missing": "Restore failed: missing file ({file}) or section ({section})",
    "tidy.dest-active": "active memory",
    "tidy.dest-archive": "archive",
    "tidy.restored-to": "\"{section}\" restored to {dest}.",
    "tidy.save-empty": "Save failed: record cannot be empty.",
    "tidy.saved-short": "Saved",
    "tidy.save-failed": "Save failed: {error}",
    "tidy.loaded-from-cold": "🔐 \"{section}\" loaded from the vault — stays in chat until you tap clear.",
    "tidy.cold-file-label": "[vault]",
    "tidy.loading-cold": "Loading vault contents...",
    "tidy.cold-empty": "The vault is empty. Use /deep or /deep-review to move records here.",
    "tidy.cold-total-one": "Vault — 1 record",
    "tidy.cold-total-many": "Vault — {n} records",
    "tidy.group-people": "People",
    "tidy.group-loops": "Loops",
    "tidy.group-reflections": "Reflections",
    "tidy.group-fragments": "Fragments",
    "tidy.group-count-one": "{label} — 1 record",
    "tidy.group-count-many": "{label} — {n} records",
    "tidy.recall-tip": "Tip: type /recall [name] to search the vault by content",
    "tidy.cold-browse-failed": "Vault browse failed: {error}",
    "tidy.searching-cold": "Searching the vault for \"{query}\"...",
    "tidy.no-cold-match": "No vault records match \"{query}\". Try /references {query} to search active and archive memory.",
    "tidy.found-cold-records-one": "Found 1 vault record matching \"{query}\". Tap it to preview:",
    "tidy.found-cold-records-many": "Found {n} vault records matching \"{query}\". Tap one to preview:",
    "tidy.cold-search-failed": "Vault search failed: {error}",
    "tidy.flush-none": "No journal entries older than {days} days found in reflections.md.",
    "tidy.flush-moving-one": "Moving 1 entry to archive_reflections.md...",
    "tidy.flush-moving-many": "Moving {n} entries to archive_reflections.md...",
    "tidy.flush-archived-one": "Archived 1 entry to archive_reflections.md.",
    "tidy.flush-archived-many": "Archived {n} entries to archive_reflections.md.",
    "tidy.flush-failed-list": "⚠ {n} failed: {list}",
    "tidy.flush-failed": "Flush failed: {error}",
    "tidy.flush-confirm-one": "1 journal entry older than {days} days — move it to archive?\n\nEntry that will be moved:\n{list}",
    "tidy.flush-confirm-many": "{n} journal entries older than {days} days — move all to archive?\n\nEntries that will be moved:\n{list}",
    "tidy.flush-download-move": "Download zip + Move",
    "tidy.flush-move-n": "Move {n} to archive",
    "tidy.cancelled": "Cancelled.",
    "tidy.audit-running-quick": "Running Quick audit on {scope}...",
    "tidy.audit-failed": "Audit failed: {error}",
    "tidy.audit-estimate-failed": "Could not estimate cost: {error}",
    "tidy.audit-deep-confirm": "⚡ Run Deep scan?\n\nScope: {scope} · {records} records across {files} files\nEstimated cost: {cost} (cap: {cap})\n\nAdds Near-duplicates (Haiku-judged) and Name Mismatches (free, deterministic) on top of the Quick scan findings.",
    "tidy.audit-large": "⚠ This is a large audit. Consider running /audit deep archived first to clean active+archive before scanning the vault with /audit deep all.",
    "tidy.audit-deep-cancelled": "Deep scan cancelled — no API call made.",
    "tidy.audit-run-deep": "Run Deep scan",
    "tidy.audit-run-deep-estimate": "Run Deep scan (estimate cost)",
    "tidy.audit-running-deep": "Running Deep scan on {scope}...",
    "tidy.audit-deep-failed": "Deep scan failed: {error}",
    "tidy.audit-last": "Last audit: {time}",
    "tidy.audit-first": "First audit on this memory.",
    "tidy.audit-header-quick-one": "Memory audit (Quick scan, free) — 1 finding · scope: {scope}",
    "tidy.audit-header-quick-many": "Memory audit (Quick scan, free) — {n} findings · scope: {scope}",
    "tidy.audit-header-deep-one": "Memory audit (Deep scan) — 1 finding · scope: {scope}",
    "tidy.audit-header-deep-many": "Memory audit (Deep scan) — {n} findings · scope: {scope}",
    "tidy.audit-skipped": "{icon} {label} (skipped — Deep scan only)",
    "tidy.cat.broken-characters": "Broken Characters",
    "tidy.cat.format-violations": "Format Violations",
    "tidy.cat.date-inconsistencies": "Date Inconsistencies",
    "tidy.cat.duplicate-headers": "Duplicate Headers",
    "tidy.cat.near-duplicates": "Near-duplicates",
    "tidy.cat.name-mismatches": "Name Mismatches",
    "tidy.cat.photo-issues": "Photo Issues",
    "tidy.audit-copy": "  (copy {i} of {n})",
    "tidy.audit-line": " — line {n}",
    "tidy.audit-heading": "{file} → heading: \"{section}\"",
    "tidy.audit-expected": "Expected: {value}",
    "tidy.audit-header-vs-created": "Header date {header} ≠ Created {created}",
    "tidy.audit-stale-due": "Open status with past Due ({due})",
    "tidy.audit-dup-detail": "Same header appears in this file more than once. Open each copy and merge or delete.",
    "tidy.audit-open-name": "Open: {name}",
    "tidy.audit-open": "Open",
    "tidy.audit-ignore": "Ignore",
    "tidy.audit-ignored": "Ignored",
    "tidy.audit-ignore-failed": "Could not save ignore: {error}",
    "tidy.deleting": "Deleting…",
    "tidy.deleted": "Deleted",
    "tidy.audit-cannot-open": "Cannot open — missing file/section reference.",
    "tidy.audit-open-manually": "Open {file} → {section} manually.",
    "tidy.scanning-verbose": "Scanning {file} for verbose records...",
    "tidy.no-verbose": "No verbose records found — memory looks tight.",
    "tidy.compact-review-failed": "Compact review failed: {error}",
    "tidy.compact-count-one": "1 verbose record found — tap Load to choose a compaction level",
    "tidy.compact-count-many": "{n} verbose records found — tap Load on each to choose a compaction level",
    "tidy.load": "Load",
    "tidy.collapse": "▲ Collapse",
    "tidy.smaller": "~{n}% smaller",
    "tidy.compact-level": "Compaction level:",
    "tidy.level-normal": "Normal",
    "tidy.level-medium": "Medium",
    "tidy.level-high": "High",
    "tidy.level-warn-medium": "Older timeline entries will be collapsed into summaries. Review carefully.",
    "tidy.level-warn-high": "⚠ Aggressive — strips to essentials only. Review every line before saving.",
    "tidy.before": "BEFORE",
    "tidy.after": "AFTER — edit below",
    "tidy.could-not-load-original": "Could not load original.",
    "tidy.no-compaction": "(No compaction needed at this level)",
    "tidy.error": "Error: {error}",
    "tidy.compacting-one": "Compacting 1 section...",
    "tidy.compacting-many": "Compacting {n} sections...",
    "tidy.compacted": "Compacted: {list} · {kb} KB saved from working memory",
    "tidy.val-empty": "Cannot save empty content.",
    "tidy.val-first-line": "First line must be the ## header with a name — e.g. \"## {title}\"",
    "tidy.val-header-changed": "Header changed — keep \"## {title}\" as the first line",
    "tidy.val-too-short": "Content looks too short — may have been accidentally cleared",
    "tidy.tier-label-active": "Active",
    "tidy.tier-label-archive": "Archive",
    "tidy.tier-label-cold": "Vault",
    "tidy.move-to-tier": "Move to {tier}?",
    "tidy.save-failed-short": "Save failed.",
    "tidy.save-before-move-failed": "Save failed before move.",
    "tidy.move-failed-short": "Move failed.",
    "tidy.unsupported-move": "Unsupported tier transition.",
    "tidy.moved-to-tier": "\"{section}\" moved to {tier}.",
    "tidy.close-failed": "Couldn't close: {error}",
    "tidy.reopen-failed": "Couldn't reopen: {error}",
    "tidy.not-found": "\"{section}\" not found.",
    "tidy.find-none": "No matches",
    "tidy.find-pos": "{i} of {n} · \"{word}\"",
    "tidy.health-stat": "**{active}K active + {archive}K archive · {pct}% of Claude's budget combined.**",
    "tidy.health-intro-a": "📦 Your memory is starting to fill up — {stat}\n\nWhosWhoZoo's memory has three tiers — now's a good moment to meet the second one.\n\n  • Active — what's loaded into every chat\n  • Archive — older records, loaded only when 📦 Archive is ON\n  • Vault — searchable forever, never auto-loaded (we'll come back to this when you need it)\n\nWhen active fills up, you have a few ways to free space:\n\n  • /archive-review — AI suggests records to move into archive\n  • /compact-review — AI suggests verbose records you can tighten in place\n  • /browse people (or any file) — see all records sorted by size\n  • Open any record with /edit [name] and tap → Archive to move it manually\n\nNo rush. Run any of these when you have five minutes.",
    "tidy.health-intro-ab": "📦 Your memory is filling up — {stat}\n\nYou've started archiving (good — that's the second tier). Now's a good moment to meet the third:\n\n  • Active + Archive — what you already know\n  • **The vault** — kept forever, searchable via /recall, never auto-loaded. Unlimited size.\n\nTwo paths from here:\n\n  • /archive-review — move more active records into archive\n  • /deep-review — move older archive records into the vault\n\nTo inspect what you have: /browse archive people shows archived people sorted by size. From any /edit [name] modal, the → Vault button moves a record directly. They stay yours — /recall [name or topic] finds anything in the vault instantly.",
    "tidy.health-intro-b": "📦 You've got a substantial archive — {stat}\n\nYou've been archiving regularly. The third tier is what unblocks long-term growth:\n\n**The vault** — records you keep but never auto-load. Searchable via /recall [name or topic]. **Unlimited.**\n\nThree ways to start:\n\n  • /deep-review — AI surfaces archive records to move\n  • /browse archive people — see archived records sorted by size; pick the heaviest\n  • /edit [name] → tap → Vault to move one directly\n\nNothing is deleted. /recall brings it back; /restore [name] undoes a move.",
    "tidy.nudge-stat": "{pct}% combined ({active}K active + {archive}K archive)",
    "tidy.nudge-info-a": "📦 Memory at {stat}. /archive-review to surface candidates, or /browse to see records by size.",
    "tidy.nudge-info-ab": "📦 Memory at {stat}. /archive-review for active → archive, or /deep-review to start moving archive → vault.",
    "tidy.nudge-info-b": "📦 Memory at {stat}. /deep-review to move older archive items to the vault. /browse archive to see them by size.",
    "tidy.nudge-warn-a": "⚠ Memory at {stat}. Active is filling up — /archive-review or /compact-review to free space.",
    "tidy.nudge-warn-ab": "⚠ Memory at {stat}. /archive-review and /deep-review both help. /restore [name] if you move something by mistake.",
    "tidy.nudge-warn-b": "⚠ Memory at {stat}. Run /deep-review soon — combined is close to Claude's limit. /browse archive shows what's biggest.",
    "tidy.nudge-crit-a": "🚨 Memory at {stat}. About to hit Claude's context limit. Run /archive-review to move records to archive now.",
    "tidy.nudge-crit-ab": "🚨 Memory at {stat}. Turning Archive ON will exceed Claude's context window. Run /archive-review and /deep-review now.",
    "tidy.nudge-crit-b": "🚨 Memory at {stat}. Turning Archive ON will exceed Claude's context window — your message will fail. Run /deep-review now.",
    "help.summary-intro": "Type / to see all commands with descriptions.",
    "help.most-useful": "Most useful:",
    "help.line-edit": "/edit [query]       — browse & edit records (free)",
    "help.line-references": "/references [topic] — search across all memory",
    "help.line-archive": "/archive [query]    — move a record to the filing cabinet",
    "help.line-recall": "/recall [query]     — browse or search the vault",
    "help.line-costs": "/costs              — see your API spend",
    "help.line-cls": "/cls                — clear chat",
    "help.no-internet": "Claude only answers from your memory files — no internet access.",
    "help.full-link": "Full command reference & cost guide →",
    "security.title": "Login history:",
    "security.none": "No login history recorded yet.",
    "security.unknown-location": "unknown location",
    "security.count-one": "{n} session (up to 20 stored). Location from Cloudflare geolocation.",
    "security.count-many": "{n} sessions (up to 20 stored). Location from Cloudflare geolocation.",
    "security.load-failed": "Could not load login history: {error}",
    "contacts.none": "No contacts found in {file}. Make sure it's a vCard (.vcf) or CSV export from your contacts app.",
    "contacts.warn-tokens": "\nEstimated token addition: ~{n} tokens.",
    "contacts.warn-batch": " Consider importing a smaller batch if memory is near capacity.",
    "contacts.found-one": "Found 1 contact in {file}.{warn}",
    "contacts.found-many": "Found {n} contacts in {file}.{warn}",
    "contacts.import-btn": "Import {n}",
    "contacts.importing": "Importing {i} / {n}…",
    "contacts.importing-name": "Importing {i} / {n} — {name}",
    "contacts.added-one": "1 new record added",
    "contacts.added-many": "{n} new records added",
    "contacts.skipped": "{n} already existed (skipped)",
    "contacts.failed": "{n} failed",
    "contacts.done": "✓ Import done — {parts}. Type /edit to browse or update any record.",
    "everyday.saved-next": "Saved. Next update — {i} of {n}. Tap Save or tell me what to change.",
    "everyday.saved-plain": "Saved.",
    "everyday.op-warnings": " · ⚠ Op warnings: {list}",
    "everyday.reopened-updated": "Reopened and updated — {file} ✓{warn}\n\n{summary}",
    "everyday.saved-confirmed": "Saved confirmed — {file} ✓{warn}\n\n{summary}",
    "everyday.saved-not-visible": "Saved — {file} (write landed but section not yet visible in read-back)",
    "everyday.saved-unverified": "Saved — {file} (could not verify write, check your connection)",
    "everyday.saved-no-readback": "Saved · could not verify KV read-back",
    "everyday.saved-verified": "Saved and verified.",
    "everyday.closed-loop-exists": "A closed loop named \"{title}\" already exists. You can open it to reopen or review it, or ask me to create a new list with a different name.",
    "everyday.couldnt-save": "Couldn't save: {error}",
    "everyday.couldnt-save-create": "Couldn't save: {error}\n\nAsk me to create a new record for {name} first, then I can add to it.",
    "everyday.this-person": "this person",
    "everyday.cancelled-nothing": "Cancelled — nothing saved.",
    "everyday.back-unsaved": "You have changes here. Tap Save or Cancel first.",
    "everyday.back-busy": "Still working. Please wait a moment.",
    "everyday.cancelled-more": "Cancelled — nothing saved. Remaining proposed updates also discarded.",
    "everyday.checklist-failed": "Couldn't update: {error}",
    "everyday.delete-photo": "Delete photo",
    "everyday.photo-r2-missing": "Photo storage (R2) is not configured on your worker.",
    "everyday.upload-failed": "Upload failed: {error}",
    "everyday.src-view": "🔗 View sources",
    "everyday.src-checking": "🔗 Checking sources…",
    "everyday.src-finding": "🔗 Finding sources…",
    "everyday.src-relabeled-one": "The answer cited {names}, which isn't a record in your notes. These records match what it said — they may not be exactly where it came from.",
    "everyday.src-relabeled-many": "The answer cited {names}, which aren't records in your notes. These records match what it said — they may not be exactly where it came from.",
    "everyday.src-none": "No specific records were used for this response.",
    "everyday.src-guessed": "No sources were cited with this answer. These records only match names it mentions — they may not be where it came from.",
    "everyday.src-unverified-one": "Couldn't check one of these against your notes just now.",
    "everyday.src-unverified-many": "Couldn't check {n} of these against your notes just now.",
    "everyday.src-ambiguous": "The answer cited {names}, which doesn't point to a single record, so it can't tell which one was meant.",
    "everyday.src-missing-one": "Cited by the answer but not found anywhere in your notes: {names}. Treat what it said about that record with caution.",
    "everyday.src-missing-many": "Cited by the answer but not found anywhere in your notes: {names}. Treat what it said about those records with caution.",
    "everyday.journal-usage": "Usage: /journal <your entry>\n\nOr hold the orb in conversation mode to start a voice journal session.",
    "everyday.polishing": "Polishing entry...",
    "everyday.journal-summary": "Journal entry · {summary}",
    "everyday.journal-summary-date": "Journal entry · {date} {time}",
    "everyday.cmd-partial": "Looks like you started typing a command. Type more characters and use ↑/↓ to pick from the menu, or /help for the full list.",
    "everyday.cmd-unknown": "Unknown command: {cmd}\n\nType / and use ↑/↓ arrows to pick from the menu, or /help for the full list. If you meant to send \"{cmd}\" as text, remove the leading slash.",
    "everyday.cache-new": "⚡ new session",
    "model.quick": "Quick",
    "model.thorough": "Thorough",
    "everyday.badge-full": "{pct} full",
    "header.vault": "Vault",
    "everyday.vault-in-context": "vault record in context",
    "everyday.vault-clear": "clear",
    "everyday.cache-hit": "💾 cheaper",
    "cmd.cost-legend": "¢ costs a few cents at most · $ costs about as much as a chat message",
    "notes.title": "My notes",
    "notes.search": "Search all notes",
    "notes.all": "All",
    "notes.back": "Back",
    "notes.edit": "Edit",
    "notes.ask": "Ask about this",
    "notes.ask-start": "About {title}:",
    "notes.empty": "Nothing here yet.",
    "notes.no-match": "Nothing matches that.",
    "notes.archived": "Archived",
    "notes.archive-off": "Archived notes aren't included. To add them, turn on 📦 Archive in the chat.",
    "notes.closed": "Closed",
    "notes.due": "Due {date}",
    "notes.due-today": "Due today",
    "notes.overdue": "Overdue: was due {date}",
    "notes.tasks-done": "{done} of {total} done",
    "notes.load-failed": "Couldn't load your notes: {error}",
    "menu.title": "Menu",
    "menu.loops": "Open loops",
    "menu.loops-none": "No open loops right now.",
    "menu.journal": "Journal",
    "menu.vault": "Search the vault",
    "menu.clean": "Clean up memory",
    "menu.transfer": "Send to my other device",
    "menu.help": "Help",
    "menu.journal-write": "Write an entry",
    "menu.journal-past": "Past entries",
    "menu.clean-check": "Check for problems",
    "menu.clean-archive": "Move old records to the archive",
    "menu.clean-shorten": "Shorten long records",
    "menu.clean-vault": "Move old records to the vault",
    "everyday.analyzing-verbosity": "Analyzing \"{section}\" for verbosity...",
    "everyday.updates-ready-many": "{n} memory updates ready — reviewing 1 of {n}. Tap Save or tell me what to change.",
    "everyday.update-ready": "Memory update ready — tap Save or tell me what to change.",

    // ---- Photo UI ----
    "photo.strip.label":         "Photos ({n})",
    "photo.strip.add":           "Add photo",

    // ---- Audit actions ----
    "audit.btn-delete-r2":       "Delete from R2",
    "audit.btn-open-record":     "Open record",
  },

  es: {
    // ---- Setup screen ----
    "setup.subtitle-new":       "Conecta tu memoria para comenzar.", // needs-review
    "setup.subtitle-recovery":  "Ingresa tu Clave de Acceso para restablecer tu frase de contraseña.", // needs-review
    "setup.privacy-note":       "Tus notas se almacenan en tu propia cuenta privada — nunca se usan para entrenar IA y nunca se nos envían.", // needs-review
    "setup.label-worker-url":   "URL del Worker",
    "setup.label-access-key":   "Clave de Acceso",
    "setup.label-access-key-hint": "(de la configuración)", // needs-review
    "setup.label-passphrase":   "Elige una frase de contraseña",
    "setup.label-confirm":      "Confirmar frase de contraseña",
    "setup.ph-worker-url":      "https://tu-worker.workers.dev", // needs-review
    "setup.ph-access-key":      "Pega tu clave de acceso",
    "setup.ph-passphrase":      "Al menos 12 caracteres",
    "setup.ph-confirm":         "Confirmar frase de contraseña",
    "setup.btn-setup":          "Configurar",
    "setup.btn-setup-loading":  "Configurando…",
    "setup.link-how":           "¿Cómo funciona esto? →",

    // ---- Login screen ----
    "login.subtitle-new-visitor": "WhosWhoZoo es una app de memoria personal — cada usuario tiene su propia copia. Inicia sesión si es la tuya, o visita whoszoo.app para configurar la tuya.", // needs-review
    "login.subtitle-returning": "Bienvenido de nuevo. Ingresa tu frase de contraseña para continuar.", // needs-review
    "login.label-passphrase":   "Frase de contraseña",
    "login.ph-passphrase":      "Ingresa tu frase de contraseña",
    "login.btn-unlock":         "Desbloquear",
    "login.btn-unlock-loading": "Desbloqueando…",
    "login.btn-biometric":      "Usar huella digital",
    "login.btn-forgot":         "¿Olvidaste tu frase? Usa la clave de acceso para restablecer →", // needs-review

    // ---- Settings panel ----
    "settings.title":           "Configuración",
    "settings.btn-back":        "← Volver a la app",
    "settings.btn-change-passphrase": "Cambiar frase de contraseña",
    "settings.btn-signout":     "Cerrar sesión",
    "settings.btn-help":        "Ayuda y documentación",
    "settings.btn-share":       "Recomienda WhosWhoZoo a alguien", // needs-review
    "settings.share-message":   "WhosWhoZoo — una app de memoria personal. Le cuento lo que vale la pena recordar — personas, conversaciones, cabos sueltos — y se lo pregunto más adelante.",  // needs-review
    "settings.share-copied":    "Mensaje copiado — enlaza a whoszoo.app", // needs-review
    "settings.share-failed":    "No se pudo copiar — el enlace es whoszoo.app", // needs-review
    "settings.access-key-note": "La clave de acceso se puede rotar en <a href='https://whoszoo.app/setup' target='_blank' rel='noopener'>whoszoo.app/setup</a>", // needs-review
    "settings.label-voice":     "Entrada de voz",
    "settings.opt-auto":        "Auto",
    "settings.opt-whisper":     "Whisper (preciso)",
    "voice.privacy.body":       "🎙 Una nota rápida antes de tu primera sesión de voz: el modo Auto es rápido y gratuito, pero en Chrome y Edge envía tu grabación al servicio de voz de Google, no a través de tu propio Worker. Para preguntas del día a día es un buen equilibrio. ¿Vas a hablar de algo confidencial? Whisper envía el audio a través de tu Worker al servicio de IA de Cloudflare, que no entrena con él ni lo conserva; queda cubierto por la asignación diaria gratuita de Cloudflare. Puedes cambiarlo cuando quieras en Configuración → Entrada de voz.", // needs-review
    "voice.privacy.switch":     "🔒 Usar Whisper", // needs-review
    "voice.privacy.keep":       "⚡ Seguir con Auto", // needs-review
    "voice.privacy.switched":   "Cambiado a Whisper", // needs-review
    "settings.label-whisper-lang": "Idioma de voz", // needs-review
    "settings.label-autolock":  "Bloqueo automático",
    "settings.opt-never":       "Nunca",
    "settings.opt-on":          "Activado", // needs-review
    "settings.opt-off":         "Desactivado", // needs-review
    "settings.label-cap":       "Límite de gasto diario",
    "settings.label-theme": "Apariencia", // needs-review
    "settings.opt-dark": "Oscuro", // needs-review
    "settings.opt-light": "Claro", // needs-review
    "settings.opt-device": "Igual que mi dispositivo", // needs-review
    "settings.label-token-saver":  "Olvidar chats de voz", // needs-review
    "settings.hint-token-saver":   "Empieza una conversación nueva cada vez que sales del modo de voz, así las respuestas salen más baratas. Tu memoria no cambia.", // needs-review
    "settings.label-language":  "Idioma",
    "settings.toggle-advanced": "Avanzado",
    "settings.toggle-apikeys":  "Claves API",
    "settings.label-worker-url-adv":  "URL del Worker",
    "settings.hint-worker-url-adv":   "Solo cambia esto si volviste a implementar en una nueva dirección.", // needs-review
    "settings.btn-test-save":         "Probar y guardar",
    "settings.btn-test-save-loading": "Probando…",
    "settings.hint-apikeys":    "Solo escritura — los valores se guardan en tu worker. Deja en blanco para mantener la clave actual.", // needs-review
    "settings.apikey-source-setup": "✓ Usando clave de configuración",
    "settings.apikey-source-app":   "✓ Usando clave guardada aquí",
    "voice.allowance-exhausted":   "Se agotó la asignación gratuita de voz de Cloudflare por hoy. Las respuestas siguen como texto y la entrada por voz se pausa hasta mañana; escribe en su lugar.", // needs-review
    "voice.ai-not-configured":     "La voz necesita la conexión de IA de Cloudflare. Ejecuta la actualización en whoszoo.app/setup para añadirla.", // needs-review
    "voice.recording-kept":        "No se pudo transcribir esta grabación del diario, así que se ha conservado. Guárdala abajo y luego escríbela o díctala de nuevo más tarde.", // needs-review
    "voice.recording-download":    "⬇ Guardar grabación", // needs-review
    "voice.fallback-credits":      "Se agotaron tus créditos de ElevenLabs, así que por ahora las respuestas usan Asteria u Orion. Recarga en elevenlabs.io o elige Asteria u Orion en Ajustes.", // needs-review
    "voice.fallback-error":        "ElevenLabs no respondió, así que esta respuesta usó Asteria u Orion.", // needs-review
    "voice.credits-exhausted":     "Se agotaron tus créditos de ElevenLabs y también la voz gratuita de Cloudflare de hoy. Las respuestas se muestran como texto hasta que recargues en elevenlabs.io o la cuota gratuita se renueve a medianoche UTC.", // needs-review
    "voice.unavailable":           "ElevenLabs no respondió y la voz gratuita de Cloudflare tampoco está disponible ahora. Por ahora las respuestas se muestran como texto.", // needs-review
    "voice.reload-needed":         "El modo de voz necesita actualizarse: recarga la página.", // needs-review
    "settings.apikey-not-configured": "No configurado",
    "settings.apikey-btn-save":         "Guardar",
    "settings.apikey-btn-save-loading": "Guardando…",
    "settings.apikey-btn-clear":         "Eliminar anulación",
    "settings.apikey-btn-clear-loading": "Eliminando…",
    "settings.apikey-cleared":   "Eliminado — usando clave de instalación.",
    "settings.apikey-enter-value": "Ingresa un valor de clave.",
    "settings.apikey-saved":     "Guardado.",
    "settings.fingerprint-unavailable": "Desbloqueo por huella digital",
    "settings.fingerprint-unavailable-badge": "no disponible en este navegador",
    "settings.fingerprint-setup": "Configurar desbloqueo por huella digital",
    "settings.fingerprint-remove-badge": "✓ Eliminar",
    "settings.btn-install":         "Instalar en la pantalla de inicio", // needs-review
    "settings.install-done-badge": "✓ Instalada", // needs-review
    "settings.install-retry":      "Aún no está listo en esta página — intenta recargar.", // needs-review
    "settings.fingerprint-setup-loading": "Configurando…",

    // ---- Change passphrase sub-form ----
    "cp.label-current":  "Frase de contraseña actual",
    "cp.label-new":      "Nueva frase de contraseña",
    "cp.label-confirm":  "Confirmar nueva frase de contraseña",
    "cp.ph-current":     "Frase de contraseña actual",
    "cp.ph-new":         "Al menos 12 caracteres",
    "cp.ph-confirm":     "Confirmar nueva frase de contraseña",
    "cp.btn-update":     "Actualizar frase de contraseña",
    "cp.btn-back":       "← Volver a configuración",

    // ---- Installer link ----
    "install.get-title": "Configúrate →", // needs-review
    "install.get-sub":   "whoszoo.app — asistente de configuración, guía de instalación y cómo funciona", // needs-review

    // ---- Loading screen ----
    "loading.text": "Cargando tus memorias...",

    // ---- Chat UI ----
    "chat.cold-storage-cleared": "Registro de la bóveda eliminado del contexto.",
    "chat.cleared":              "Chat borrado. La memoria sigue cargada.",
    "chat.biometric-offer":      "Activa el desbloqueo por huella digital para iniciar sesión sin escribir tu frase la próxima vez.", // needs-review
    "chat.input-placeholder":    "Pregunta a tu memoria...", // needs-review
    "chat.attach-placeholder":   "Agrega instrucciones para el archivo adjunto...", // needs-review
    "chat.last-login":           "Acceso anterior: {time}", // needs-review
    "chat.bulk-since-login":     "⚠ {count} exportación/importación de datos desde tu último acceso: {actions}. Si no fuiste tú, cambia tu frase de contraseña ahora.", // needs-review
    "security.method.passphrase":"frase de contraseña", // needs-review
    "security.method.biometric": "biométrico", // needs-review
    "security.method.setup":     "configuración inicial", // needs-review
    "security.method.recovery":  "recuperación con clave de acceso", // needs-review
    "security.method.failed":    "intento fallido", // needs-review
    "security.method.export":    "exportación cifrada", // needs-review
    "security.method.export-plain":"exportación SIN CIFRAR (texto plano)", // needs-review
    "security.method.import":    "importación (memoria sobrescrita)", // needs-review
    "modal.reauth-title":        "Confirma que eres tú", // needs-review
    "modal.reauth-desc":         "Esto crea o restaura una copia completa de tu memoria. Ingresa tu frase de contraseña para continuar.", // needs-review
    "modal.reauth-ph":           "Ingresa tu frase de contraseña", // needs-review
    "modal.reauth-wrong":        "Frase de contraseña incorrecta.", // needs-review
    "chat.audit-ignored-time":   "· ignorado {time}", // needs-review
    "chat.photo-one-at-a-time":    "⚠ Por favor agrega las fotos de a una — adjunta una imagen por mensaje y pídeme que la guarde.", // needs-review
    "chat.photo-data-unavailable": "⚠ Datos de la foto no disponibles — adjunta la foto y vuelve a intentarlo.", // needs-review
    "chat.photo-r2-required":      "⚠ Las fotos requieren almacenamiento R2. Consulta Ayuda → Configuración de R2 — es gratuito en el nivel gratuito de Cloudflare.", // needs-review
    "chat.photo-upload-failed":    "⚠ La subida de la foto falló: {error}", // needs-review
    "chat.photo-added":            "📷 Foto agregada al registro de {name}.", // needs-review
    "chat.photo-saved-partial":    "⚠ Foto guardada en el almacenamiento pero no se pudo actualizar el registro de {name}: {error}. Agrega manualmente – Photo: {filename} en la sección ### Photos.", // needs-review
    "chat.photo-save-failed":      "⚠ Error al guardar la foto: {error}", // needs-review
    "chat.photo-zip-summary":      "ZIP exportado — {done}/{total} foto(s) incluida(s).", // needs-review
    "chat.photo-restore-progress": "Restaurando fotos ({done} de {total})…", // needs-review
    "chat.photo-restore-all":      "{n} foto(s) restaurada(s)", // needs-review
    "chat.photo-restore-none":     "⚠ Fotos no restauradas — R2 no está configurado en este worker", // needs-review
    "chat.photo-restore-partial":  "{done}/{total} foto(s) restaurada(s) (algunas fallaron)", // needs-review
    "time.days-ago-one":         "hace 1 día", // needs-review
    "time.days-ago-many":        "hace {n} días", // needs-review
    "time.hours-ago-one":        "hace 1 hora", // needs-review
    "time.hours-ago-many":       "hace {n} horas", // needs-review
    "time.minutes-ago-one":      "hace 1 minuto", // needs-review
    "time.minutes-ago-many":     "hace {n} minutos", // needs-review
    "time.just-now":             "hace un momento", // needs-review

    // ---- Modals — Preview ----
    "modal.preview-title": "Vista previa de memoria",
    "modal.btn-cancel":    "Cancelar",
    "modal.btn-save":      "Guardar",

    // ---- Modals — Archive Review ----
    "modal.archive-title":       "Revisión de archivo",
    "modal.btn-archive-cancel":  "Cancelar",
    "modal.btn-archive-confirm": "Archivar seleccionados ({n})",

    // ---- Modals — Vault Review ----
    "modal.deep-title":       "Revisión de la bóveda",
    "modal.btn-deep-cancel":  "Cancelar",
    "modal.btn-deep-confirm": "Mover a la bóveda ({n})",

    // ---- Modals — Compact Review ----
    "modal.compact-title":       "Revisión de compactación",
    "modal.btn-compact-cancel":  "Cancelar",
    "modal.btn-compact-confirm": "Compactar seleccionados ({n})",
    "compact.tally-one":         "1 vista previa cargada · est. ¢{cost}", // needs-review
    "compact.tally-many":        "{n} vistas previas cargadas · est. ¢{cost}", // needs-review

    // ---- Modals — Edit ----
    "modal.edit-title":      "Editar registro",
    "modal.btn-edit-cancel": "Cancelar",
    "modal.btn-edit-save":   "Guardar",
    "modal.btn-edit-delete": "Eliminar registro",
    "modal.btn-move":        "Mover",

    // ---- Modals — Delete ----
    "modal.delete-title":        "Eliminar registro",
    "modal.delete-warning":      "Esto elimina permanentemente el registro de la memoria. No se puede deshacer.", // needs-review
    "modal.delete-confirm-hint": "Escribe delete para confirmar",
    "modal.delete-ph":           "Escribe \"delete\" para confirmar",
    "modal.btn-delete-cancel":   "Cancelar",
    "modal.btn-delete-confirm":  "Eliminar",

    // ---- Modals — Access Key Gate ----
    "modal.btn-access-cancel": "Cancelar",
    "modal.btn-access-confirm":"Continuar",

    // ---- Modals — Export Zip ----
    "modal.export-zip-title":        "Exportar archivos de texto plano",
    "modal.export-zip-confirm-hint": "Escribe unencrypted para confirmar que entiendes.",
    "modal.export-zip-ph":           "Escribe \"unencrypted\" para confirmar",
    "modal.btn-export-zip-cancel":   "Cancelar",
    "modal.btn-export-zip-confirm":  "Descargar Zip",

    // ---- Modals — Reset ----
    "modal.reset-title":        "Restablecer sistema de memoria",
    "modal.reset-confirm-hint": "Escribe reset para confirmar",
    "modal.reset-ph":           "Escribe \"reset\" para confirmar",
    "modal.reset-name-hint":    "Nuevo nombre para este sistema",
    "modal.reset-name-ph":      "Nombre",
    "modal.btn-reset-cancel":   "Cancelar",
    "modal.btn-reset-confirm":  "Restablecer memoria",

    // ---- Modals — Export Backup ----
    "modal.export-title":       "Exportar copia de seguridad de memoria",
    "modal.export-ph-pw":       "Contraseña",
    "modal.export-ph-pw2":      "Confirmar contraseña",
    "modal.btn-export-cancel":  "Cancelar",
    "modal.btn-export-confirm": "Exportar",
    "modal.export-include-photos":      "Incluir fotos", // needs-review
    "modal.export-include-photos-hint": "Desactiva para un archivo más pequeño — tus fotos están seguras en R2.", // needs-review

    // ---- Modals — Import Backup ----
    "modal.import-title":       "Importar copia de seguridad de memoria",
    "modal.import-ph-pw":       "Contraseña de la copia de seguridad",
    "modal.btn-import-cancel":  "Cancelar",
    "modal.btn-import-decrypt": "Descifrar",
    "modal.btn-import-back":    "← Atrás",
    "modal.btn-import-cancel2": "Cancelar",
    "modal.btn-import-confirm": "Sobrescribir memoria",

    // ---- Drop overlay ----
    "drop.label": "Suelta el archivo para adjuntar",
    "drop.sub":   "Imágenes · PDF · TXT",

    // ---- Toast messages ----
    "toast.fill-worker-key":          "Por favor completa la URL del Worker y la clave de acceso.",
    "toast.passphrase-too-short":     "La frase de contraseña debe tener al menos 12 caracteres.",
    "toast.passphrase-mismatch":      "Las frases de contraseña no coinciden.",
    "toast.enter-passphrase":         "Ingresa tu frase de contraseña.",
    "toast.no-passphrase-set":        "No hay frase configurada. Usa la clave de acceso para configurar.", // needs-review
    "toast.incorrect-passphrase":     "Frase de contraseña incorrecta.",
    "toast.connection-failed":        "No se pudo conectar al servidor — revisa tu conexión.",
    "toast.worker-fetch-failed":      "No se pudo alcanzar el worker — revisa la URL.",
    "error.offline": "No tienes conexión — tu mensaje no se envió.", // needs-review
    "error.network": "No se pudo conectar con tu memoria. Revisa tu conexión e inténtalo de nuevo.", // needs-review
    "error.busy": "Claude está ocupado ahora mismo. Inténtalo de nuevo en un momento.", // needs-review
    "error.cap": "Has alcanzado el límite de gasto de hoy. Puedes subirlo en Configuración.", // needs-review
    "error.memory-full": "Tu memoria es demasiado grande para enviarla de una vez. Desactiva 📦 Archivo o mueve registros antiguos a la bóveda con /deep-review.", // needs-review
    "error.reply-cut": "Esa respuesta era demasiado larga y se cortó. Si estabas guardando algo largo, envíalo en dos o tres partes.", // needs-review
    "error.session-ended": "Tu sesión terminó — desbloquea para continuar.", // needs-review
    "error.generic": "Algo salió mal — tu mensaje no se envió.", // needs-review
    "error.btn-retry": "Reintentar", // needs-review
    "error.btn-settings": "Abrir Configuración", // needs-review
    "error.btn-details": "Detalles", // needs-review
    "error.short.offline": "no tienes conexión", // needs-review
    "error.short.network": "no se pudo conectar con tu memoria — revisa tu conexión", // needs-review
    "error.short.busy": "Claude está ocupado — inténtalo en un momento", // needs-review
    "error.short.cap": "se alcanzó el límite de gasto de hoy (Configuración → Límite de gasto diario)", // needs-review
    "error.short.session-ended": "tu sesión terminó — desbloquea e inténtalo de nuevo", // needs-review
    "error.short.generic": "algo salió mal", // needs-review
    "toast.worker-url-saved":         "URL del Worker guardada.",
    "toast.url-empty":                "La URL no puede estar vacía.",
    "toast.url-unreachable":          "No se puede alcanzar esa URL. Revisa la dirección e intenta de nuevo.", // needs-review
    "toast.fingerprint-enabled":      "Desbloqueo por huella digital activado.",
    "toast.fingerprint-removed":      "Desbloqueo por huella digital eliminado.",
    "toast.fingerprint-remove-failed":"No se pudo eliminar el método biométrico. Intenta de nuevo.",
    "toast.current-passphrase-required": "Ingresa tu frase de contraseña actual.",
    "toast.new-passphrase-too-short": "La nueva frase de contraseña debe tener al menos 12 caracteres.",
    "toast.new-passphrase-mismatch":  "Las nuevas frases de contraseña no coinciden.",
    "toast.nothing-to-copy":          "Nada que copiar.",
    "toast.conversation-copied":      "Conversación copiada.",
    "toast.copy-failed":              "Error al copiar — intenta seleccionar manualmente.",
    "toast.context-reset":            "Empezaste de cero — la memoria sigue cargada.", // needs-review
    "toast.mic-denied":               "Acceso al micrófono denegado.",
    "toast.transcription-failed":     "Error de transcripción — inténtalo de nuevo o escribe tu mensaje.", // needs-review
    "toast.max-attachments":          "Máximo {n} archivos adjuntos por mensaje.",
    "toast.attach-add-instructions":  "Agrega instrucciones para el archivo adjunto antes de enviar.",
    "toast.archive-on":               "Archivador activado — registros más antiguos incluidos en el chat y la búsqueda.", // needs-review
    "toast.archive-off":              "Archivador desactivado — solo memoria activa.", // needs-review
    "toast.autolock-disabled":        "Bloqueo automático desactivado.",
    "toast.autolock-set":             "Bloqueo automático establecido en {label}.",
    "toast.cap-disabled":             "Límite de gasto diario desactivado.",
    "toast.cap-set":                  "Límite de gasto diario establecido en ${n}/día.",
    "toast.cap-save-failed":          "No se pudo guardar el límite: {error}",
    "toast.model-sonnet":             "Cambiado a A fondo (más inteligente, cuesta más)", // needs-review
    "toast.model-haiku":              "Cambiado a Rápido (cuesta menos)", // needs-review
    "toast.voice-switched":           "Voz: {name}",
    "toast.voice-input-set":          "Entrada de voz: {label}",
    "toast.photo-delete-failed":      "No se pudo eliminar la foto: {error}", // needs-review
    "cmd.desc.archive":                    "mover un registro al archivo (búsqueda aproximada)", // needs-review
    "cmd.desc.archive-review":             "la IA sugiere candidatos para archivar · añade [archivo] [deep] [contexto]", // needs-review
    "cmd.desc.archive-review-ignored":     "ver y restaurar sugerencias de archivo ignoradas", // needs-review
    "cmd.desc.deep":                       "mover un registro a la bóveda (nivel de acceso infrecuente)", // needs-review
    "cmd.desc.deep-review":                "la IA sugiere candidatos para la bóveda desde el nivel a largo plazo", // needs-review
    "cmd.desc.deep-review-ignored":        "ver y restaurar sugerencias de revisión profunda ignoradas", // needs-review
    "cmd.desc.audit":                      "analizar la memoria en busca de problemas de integridad (análisis rápido, gratuito)", // needs-review
    "cmd.desc.audit-deep":                 "+ detección asistida por IA de casi-duplicados y discrepancias de nombres (~3¢)", // needs-review
    "cmd.desc.audit-ignored":              "ver y restaurar hallazgos de auditoría ignorados", // needs-review
    "cmd.desc.restore":                    "restaurar un registro del archivo o la bóveda a activo", // needs-review
    "cmd.desc.cls":                        "limpiar el chat visible Y restablecer el contexto de Claude (elimina el historial de conversación)", // needs-review
    "cmd.desc.compact":                    "compactar un registro específico — elige Normal/Medio/Alto en la vista previa", // needs-review
    "cmd.desc.compact-review":             "mostrar registros extensos en los cuatro archivos", // needs-review
    "cmd.desc.compact-review-people":      "mostrar registros extensos de people.md", // needs-review
    "cmd.desc.compact-review-loops":       "mostrar registros extensos de loops.md", // needs-review
    "cmd.desc.compact-review-fragments":   "mostrar registros extensos de fragments.md", // needs-review
    "cmd.desc.compact-review-reflections": "mostrar registros extensos de reflections.md", // needs-review
    "cmd.desc.browse-people":              "listar todos los registros de people.md ordenados por tamaño", // needs-review
    "cmd.desc.browse-loops":               "listar todos los registros de loops.md ordenados por tamaño", // needs-review
    "cmd.desc.browse-fragments":           "listar todos los registros de fragments.md ordenados por tamaño", // needs-review
    "cmd.desc.browse-reflections":         "listar todos los registros de reflections.md ordenados por tamaño", // needs-review
    "cmd.desc.browse-archive-people":      "listar personas archivadas ordenadas por tamaño", // needs-review
    "cmd.desc.browse-archive-loops":       "listar bucles archivados ordenados por tamaño", // needs-review
    "cmd.desc.browse-archive-fragments":   "listar fragmentos archivados ordenados por tamaño", // needs-review
    "cmd.desc.browse-archive-reflections": "listar reflexiones archivadas ordenadas por tamaño", // needs-review
    "cmd.desc.browse-cold-people":         "listar personas en la bóveda ordenadas por tamaño", // needs-review
    "cmd.desc.browse-cold-loops":          "listar bucles en la bóveda ordenados por tamaño", // needs-review
    "cmd.desc.browse-cold-fragments":      "listar fragmentos en la bóveda ordenados por tamaño", // needs-review
    "cmd.desc.browse-cold-reflections":    "listar reflexiones en la bóveda ordenadas por tamaño", // needs-review
    "cmd.desc.costs":                      "mostrar el costo estimado de la API de Claude hoy y esta semana", // needs-review
    "cmd.desc.delete":                     "eliminar permanentemente un registro (requiere escribir delete)", // needs-review
    "cmd.desc.diagnostics":                "salud del sistema: tamaños de memoria, registro de costos, cuota de voz, errores", // needs-review
    "cmd.desc.security":                   "mostrar historial de inicio de sesión reciente (ubicación, dispositivo, método)", // needs-review
    "cmd.desc.edit":                       "editar un registro directamente (búsqueda aproximada)", // needs-review
    "cmd.desc.export":                     "descargar una copia de seguridad cifrada de todos los archivos de memoria", // needs-review
    "cmd.desc.export-plain":               "descargar un zip de texto plano de todos los archivos de memoria (sin cifrado)", // needs-review
    "cmd.desc.help":                       "mostrar los comandos disponibles", // needs-review
    "cmd.desc.import":                     "restaurar archivos de memoria desde una copia de seguridad cifrada o un zip de texto plano", // needs-review
    "cmd.desc.journal":                    "pulir y guardar una entrada de diario en reflections.md", // needs-review
    "cmd.desc.journal-flush":              "mover entradas de diario de más de 60 días al archivo (añade un número para modificar)", // needs-review
    "cmd.desc.memory-game":                "iniciar un cuestionario de memoria de personas", // needs-review
    "cmd.desc.mnemonic":                   "[nombre] para generar · [nombre: tu texto] para guardar el tuyo", // needs-review
    "cmd.desc.l":                          "bloquear la aplicación de inmediato", // needs-review
    "cmd.desc.r":                          "eliminar el historial de conversación (el scroll del chat permanece · los archivos de memoria siguen cargados)", // needs-review
    "cmd.desc.recall":                     "explorar encabezados de la bóveda · ¢ con un término de búsqueda", // needs-review
    "cmd.desc.references":                 "encontrar todos los registros que mencionan un nombre o tema", // needs-review
    "cmd.desc.import-contacts":             "importar contactos desde un archivo .vcf (vCard) o .csv — crea registros en people.md", // needs-review
    "cmd.desc.reset":                      "borrar todos los archivos de memoria a plantillas en blanco (requiere Clave de Acceso)", // needs-review
    "cmd.desc.transfer":                   "enviar esta conversación a tu otro dispositivo (disponible durante 12 horas)", // needs-review
    "transfer.sent":                       "📲 Enviada. Abre WhosWhoZoo en tu otro dispositivo para continuarla (se guarda 12 horas).", // needs-review
    "transfer.nothing":                    "Aún no hay nada que transferir — esta conversación está vacía.", // needs-review
    "transfer.too-large":                  "Esta conversación es demasiado larga para transferirla. Inténtalo de nuevo después de empezar de cero (/r).", // needs-review
    "transfer.failed":                     "No se pudo enviar la conversación — revisa tu conexión e inténtalo de nuevo.", // needs-review
    "transfer.photo-note":                 "📷 Foto adjunta en el otro dispositivo", // needs-review
    "transfer.card":                       "📲 Conversación de tu {device} · {age}", // needs-review
    "transfer.from.computer":              "computadora", // needs-review
    "transfer.from.phone":                 "teléfono", // needs-review
    "transfer.from.tablet":                "tableta", // needs-review
    "transfer.open":                       "Abrir", // needs-review
    "transfer.not-now":                    "Ahora no", // needs-review
    "transfer.continued":                  "Continuación desde tu {device} · enviada {age}", // needs-review
    "transfer.gone":                       "Esa conversación ya no está en espera — se abrió en otro lugar o caducó.", // needs-review
    "transfer.open-failed":                "No se pudo abrir la conversación — revisa tu conexión y toca Abrir de nuevo.", // needs-review
    "transfer.age.now":                    "ahora mismo", // needs-review
    "transfer.age.min":                    "hace {n} min", // needs-review
    "transfer.age.h":                      "hace {n} h", // needs-review
    "tooltip.apikey-save":     "Solo escritura — una vez guardado el valor no puede leerse", // needs-review
    "tooltip.apikey-clear":    "Elimina tu clave guardada y revierte a la clave establecida durante la instalación", // needs-review
    "tooltip.deep-badge":      "Bóveda — toca para explorar", // needs-review
    "tooltip.cls-btn":         "Toca: limpiar chat (/cls) · Mantén: empezar de cero (/r)", // needs-review
    "tooltip.copy-chat":       "Copiar conversación", // needs-review
    "tooltip.model-btn":       "Toca para cambiar modelo", // needs-review
    "tooltip.archive-btn":     "Toca para incluir archivos del archivo en el chat y búsqueda", // needs-review
    "archive.label.off":       "📦 Archivo: OFF", // needs-review
    "archive.label.on":        "📦 Archivo: ON", // needs-review
    "archive.tip.off":         "Archivo DESACTIVADO — solo memoria activa. Toca para incluir registros más antiguos.", // needs-review
    "archive.tip.on":          "Archivo ACTIVADO — registros antiguos incluidos. Cada mensaje cuesta un poco más. Toca para desactivar.", // needs-review
    "header.context-reset":    "↺ Empezar de cero", // needs-review
    "tooltip.vault-clear":     "Eliminar registro de la bóveda del contexto", // needs-review
    "tooltip.attach-btn":      "Adjuntar archivo", // needs-review
    "tooltip.conv-btn":        "Modo conversación", // needs-review
    "tooltip.conv-reset-ctx":  "Empezar una conversación nueva — tu memoria sigue cargada", // needs-review
    "tooltip.conv-voice":      "Toca para cambiar voz", // needs-review
    "tooltip.conv-archive":    "Toca para incluir archivos del archivo en el chat", // needs-review
    "tooltip.conv-transfer":   "Enviar esta conversación a tu otro dispositivo", // needs-review
    "tooltip.conv-mute":       "Silenciar micrófono", // needs-review
    "tooltip.find-prev":       "Coincidencia anterior", // needs-review
    "tooltip.find-next":       "Coincidencia siguiente", // needs-review
    "tooltip.photo-prev":      "Foto anterior", // needs-review
    "tooltip.photo-next":      "Foto siguiente", // needs-review
    "tooltip.conv-discard":    "Descartar último fragmento", // needs-review
    "tooltip.conv-finish":     "Terminar diario", // needs-review
    "conv.discard":            "↺ Descartar", // needs-review
    "conv.finish":             "✓ Terminar", // needs-review
    "conv.exit":               "✕ Salir", // needs-review
    "conv.recording-journal":  "Grabando diario", // needs-review
    "conv.keep-going":         "Continuar", // needs-review
    "conv.exit-anyway":        "Salir de todos modos", // needs-review
    "conv.label.idle":         "Toca para hablar · Mantén para diario", // needs-review
    "conv.label.listening":    "Escuchando...", // needs-review
    "conv.label.starting":     "Iniciando...", // needs-review
    "conv.label.recording":    "Grabando...", // needs-review
    "conv.label.thinking":     "Pensando...", // needs-review
    "conv.label.speaking":     "Toca el orbe para interrumpir", // needs-review
    "conv.label.hold-to-record":  "Mantén el orbe para grabar · Toca Terminar al acabar", // needs-review
    "conv.label.chunks-ready":    "Mantén para más · Toca fragmento para seleccionar · Toca de nuevo para editar", // needs-review
    "conv.label.paused":          "Toca el orbe para hablar  •  Mantén para diario", // needs-review
    "conv.label.muted":           "Silenciado  •  ↺ para descartar", // needs-review
    "conv.label.muted-listening":  "Silenciado: toca 🎤 para escuchar", // needs-review
    "conv.transcript.muted-not-sent": "Silenciado: no se envió", // needs-review
    "conv.tap-to-hear":           "🔊 Toca para escuchar la respuesta", // needs-review
    "conv.label.captured":        "Toca el orbe para enviar  •  ↺ descartar", // needs-review
    "conv.label.discarded":       "Descartado", // needs-review
    "conv.exit-msg-default":      "¿Salir del diario? Se perderá tu dictado.", // needs-review
    "conv.exit-msg-one":          "¿Salir del diario? Se perderá tu 1 fragmento grabado.", // needs-review
    "conv.exit-msg-many":         "¿Salir del diario? Se perderán tus {n} fragmentos grabados.", // needs-review
    "conv.chunks-resume-one":     "1 fragmento · Mantén para más", // needs-review
    "conv.chunks-resume-many":    "{n} fragmentos · Mantén para más", // needs-review
    "tooltip.modal-close":     "Cerrar", // needs-review
    "tooltip.voice-unsupported":"Voz no compatible con este navegador", // needs-review
    "tooltip.sort-name":       "Ordenar por nombre", // needs-review
    "tooltip.sort-size":       "Ordenar por tamaño", // needs-review
    "tooltip.cache-hit":       "Tu memoria ya estaba cargada, así que esta respuesta costó un 90% menos", // needs-review
    "tooltip.cache-miss":      "Primera respuesta de esta sesión — se cargó tu memoria, así que las siguientes costarán mucho menos", // needs-review
    "tooltip.dismiss":         "Descartar", // needs-review
    "update.ready":            "Hay una versión nueva. Al actualizar empieza un chat nuevo; tus notas están a salvo.", // needs-review
    "update.btn":              "Actualizar", // needs-review
    "update.attached":         "Primero envía o quita el archivo adjunto.", // needs-review
    "install.banner":          "Añade WhosWhoZoo a tu pantalla de inicio para acceder más rápido.", // needs-review
    "install.btn":             "Instalar", // needs-review
    "install.ios-steps":       "Para instalar: toca Compartir y luego «Añadir a pantalla de inicio».", // needs-review
    "tooltip.audit-ignore":    "No aparecerá en auditorías futuras.", // needs-review
    "tooltip.skip-suggest":    "No sugerir nunca más", // needs-review
    "tooltip.delete-chunk":    "Eliminar este fragmento", // needs-review
    "tooltip.remove":          "Eliminar", // needs-review
    "tooltip.photo-delete":    "Eliminar foto", // needs-review
    "tooltip.photo-chip":      "Ver fotos de {name}", // needs-review
    "tooltip.show-passphrase": "Mostrar frase de contraseña", // needs-review
    "tooltip.stop-btn":          "Detener generación", // needs-review
    "tooltip.send":              "Enviar", // needs-review
    "tooltip.model-sonnet":    "A fondo — respuestas más inteligentes y cuidadosas (Claude Sonnet). Unas 5× más caro por mensaje. Toca para Rápido.", // needs-review
    "tooltip.model-haiku":       "Rápido — rápido y barato (Claude Haiku). Ideal para preguntas cotidianas. Toca para A fondo en las difíciles.", // needs-review
    "tooltip.badge-memory-only": "{pct} lleno — tu memoria ocupa el {pct} de lo que Claude puede leer en un mensaje", // needs-review
    "tooltip.badge-breakdown":   "{pct} lleno — de lo que Claude puede leer en un mensaje: {parts}", // needs-review
    "tooltip.badge-part-memory": "memoria {n}%", // needs-review
    "tooltip.badge-part-vault":  "registro de la bóveda {n}%", // needs-review
    "tooltip.badge-part-history":"este chat {n}%", // needs-review
    "tooltip.conv-ctx-suffix":   " — toca ↺ Empezar de cero si las respuestas van lentas o incompletas", // needs-review

    // ---- Daily brief (open loops at session start) ----
    "brief.header":              "📋 Tareas pendientes — {summary}", // needs-review
    "brief.part-overdue":        "{n} vencida", // needs-review
    "brief.part-due-today":      "{n} para hoy", // needs-review
    "brief.part-due-week":       "{n} para esta semana", // needs-review
    "brief.part-open-tasks":     "{n} con tareas abiertas", // needs-review
    "brief.part-new":            "{n} abierta", // needs-review
    "brief.badge-overdue":       "⚠ vencida ({date})", // needs-review
    "brief.badge-due-today":     "• para hoy", // needs-review
    "brief.badge-due-date":      "• para el {date}", // needs-review
    "brief.badge-open-tasks":    "• tareas abiertas", // needs-review
    "brief.badge-new":           "• abierta", // needs-review
    "brief.toast-load-failed":   "No se pudo cargar la tarea", // needs-review
    "brief.toast-open-failed":   "No se pudo abrir la tarea", // needs-review
    "brief.hint":                "Toca para abrir · o di \"cierra mi tarea [nombre]\"", // needs-review
    "since.title":               "Desde la última vez", // needs-review
    "since.view":                "Ver", // needs-review
    "since.history":             "Historial", // needs-review
    "since.hide":                "Ocultar", // needs-review
    "since.tidy":                "Ordenar", // needs-review
    "since.more":                "Más información", // needs-review
    "everyday.journal-restore-one": "Una sesión de diario de hace {n} minuto se interrumpió. ¿Restaurarla?", // needs-review
    "everyday.journal-restore-many": "Una sesión de diario de hace {n} minutos se interrumpió. ¿Restaurarla?", // needs-review
    "everyday.journal-restore-btn": "Restaurar sesión", // needs-review
    "everyday.journal-discard-btn": "Descartar", // needs-review
    "everyday.journal-restored": "Sesión de diario restaurada — abre el modo conversación para continuar.", // needs-review
    "everyday.lock-write-cancelled": "El bloqueo por inactividad canceló una actualización de memoria pendiente. Vuelve a pedirla después de desbloquear.", // needs-review
    "everyday.signout-confirm": "¿Cerrar sesión en WhosWhoZoo?", // needs-review
    "everyday.cp-updating": "Actualizando…", // needs-review
    "everyday.bio-offer": "Activa el desbloqueo por huella digital para entrar la próxima vez sin escribir tu frase de contraseña.", // needs-review
    "everyday.bio-enable": "Activar huella digital", // needs-review
    "everyday.bio-skip": "Ahora no", // needs-review
    "everyday.loading-starting": "Iniciando...", // needs-review
    "everyday.loading": "Cargando...", // needs-review
    "everyday.loading-ready": "Listo.", // needs-review
    "everyday.loading-expired": "La sesión caducó. Toca para volver a entrar.", // needs-review
    "everyday.loading-failed": "No se pudieron cargar los recuerdos: {error}. Toca para reintentar.", // needs-review
    "everyday.history-recent": "Recientes", // needs-review
    "everyday.conflict-reload": "Recargar registro", // needs-review
    "everyday.conflict-dismiss": "Descartar", // needs-review
    "everyday.context-reset-btn": "Restablecer (/r)", // needs-review
    "everyday.context-warning": "{n} intercambios · empezar de cero haría las respuestas más baratas y rápidas.", // needs-review
    "everyday.divider-label": "✓ Empezar de cero", // needs-review
    "everyday.divider-text": "Claude solo ve los mensajes debajo de este punto.", // needs-review
    "everyday.welcome-title": "¿Quién hay en tu zoo?", // needs-review
    "everyday.welcome-sub": "Cuéntame sobre las personas de tu vida — luego pregúntame lo que quieras sobre ellas.", // needs-review
    "everyday.welcome-starter-1": "Acabo de conocer a [Nombre] en [lugar], trabaja en [empresa]", // needs-review
    "everyday.welcome-starter-2": "Agrega un fragmento: [algo breve que recordar]", // needs-review
    "everyday.welcome-starter-3": "¿Qué sé de [Nombre]?", // needs-review
    "everyday.preview-new": "NUEVO REGISTRO → {file}", // needs-review
    "everyday.preview-add": "AÑADIR A → {file} › {section}", // needs-review
    "everyday.preview-reopen": "REABRIR TAREA → {file}", // needs-review
    "everyday.preview-update": "ACTUALIZAR → {file} › {section}", // needs-review
    "everyday.preview-photo": "AGREGAR FOTO → {name}", // needs-review
    "everyday.preview-count": "{i} de {n}", // needs-review
    "everyday.preview-photo-unavailable": "Vista previa de la foto no disponible.", // needs-review
    "everyday.view-record": "Ver registro →", // needs-review
    "everyday.open-record-failed": "No se pudo abrir el registro.", // needs-review
    "everyday.unknown-write-action": "⚠ Acción de escritura no reconocida \"{action}\" — no se guardó nada. Vuelve a pedirlo.", // needs-review
    "everyday.open-loop": "Abrir la tarea existente →", // needs-review
    "everyday.load-failed": "No se pudo cargar el contenido.", // needs-review
    "everyday.deleted": "Eliminado: \"{section}\" de {file}.", // needs-review
    "everyday.delete-failed": "No se pudo eliminar: {error}", // needs-review
    "everyday.photo-r2-failed": "Se quitó la referencia a la foto, pero no se pudo eliminar la imagen guardada ({error}). Ejecuta /audit deep para limpiarla.", // needs-review
    "everyday.photo-not-image": "Selecciona un archivo de imagen.", // needs-review
    "everyday.photo-heic": "Las fotos HEIC no son compatibles — vuelve a tomarla en JPEG o conviértela primero.", // needs-review
    "everyday.photo-too-large": "Foto demasiado grande — máximo 10 MB.", // needs-review
    "everyday.photo-ref-failed": "No se pudo guardar la referencia a la foto: {error}", // needs-review
    "everyday.photo-attach-failed": "No se pudo adjuntar la foto: {error}", // needs-review
    "everyday.saving": "Guardando...", // needs-review
    "everyday.reload-failed": "No se pudo recargar.", // needs-review
    "everyday.reload-failed-detail": "No se pudo recargar: {error}", // needs-review
    "everyday.saved": "\"{title}\" guardado.", // needs-review
    "everyday.still-there": "¿Sigues ahí? Comprobando...", // needs-review
    "everyday.transcribing": "Transcribiendo…", // needs-review
    "everyday.saving-journal": "Guardando el diario...", // needs-review
    "everyday.exporting": "Exportando…", // needs-review
    "everyday.export-done": "Copia de seguridad exportada: {file}\n⚠ Guarda tu contraseña en un lugar seguro — si la pierdes, no hay forma de recuperarla.", // needs-review
    "everyday.verifying": "Verificando…", // needs-review
    "everyday.verify-failed": "No se pudo verificar: {error}", // needs-review
    "everyday.decrypting": "Descifrando…", // needs-review
    "everyday.zip-building": "Creando el zip…", // needs-review
    "everyday.zip-done": "Exportado: {file}\nContiene 12 archivos .md de texto sin cifrar — guarda este archivo en un lugar seguro.", // needs-review
    "everyday.zip-failed": "No se pudo exportar: {error}", // needs-review
    "everyday.importing": "Importando…", // needs-review
    "everyday.import-done": "Importación completa — {n} archivos restaurados{photos}.\nRecargando tus recuerdos…", // needs-review
    "everyday.resetting": "Restableciendo…", // needs-review
    "everyday.reset-done": "Memoria restablecida. Recargando…", // needs-review
    "everyday.hide-passphrase": "Ocultar frase de contraseña", // needs-review
    "everyday.polish-failed": "No se pudo pulir la entrada: {error}", // needs-review
    "everyday.journal-not-saved": "La entrada del diario no se guardó — Claude no generó una propuesta de guardado. Prueba /journal para empezar una nueva entrada, o escribe más detalles en el chat y pide que la guarde.", // needs-review
    "everyday.hint-archive": "📦 ¿Buscar en el archivo?", // needs-review
    "everyday.hint-cold": "🔐 ¿Buscar en la bóveda?", // needs-review
    "everyday.write-cut-off": "⚠ Se propuso una actualización de memoria, pero la respuesta se cortó antes de poder leerla. No se guardó nada. Vuelve a pedirlo.", // needs-review
    "everyday.write-parse-skipped": "⚠ {n} de {total} actualizaciones propuestas no se pudieron leer y se omitieron.", // needs-review
    "everyday.settings-advanced": "Avanzado", // needs-review
    "everyday.settings-api-keys": "Claves de API", // needs-review
    "everyday.opt-1min": "1 min", // needs-review
    "everyday.opt-5min": "5 min", // needs-review
    "everyday.opt-15min": "15 min", // needs-review
    "everyday.opt-30min": "30 min", // needs-review
    "everyday.opt-1hour": "1 hora", // needs-review
    "everyday.opt-cap-1": "$1/día", // needs-review
    "everyday.opt-cap-2": "$2/día", // needs-review
    "everyday.opt-cap-5": "$5/día", // needs-review
    "everyday.opt-cap-10": "$10/día", // needs-review
    "everyday.md-reference": "Guía de Markdown →", // needs-review
    "everyday.close-loop": "✓ Cerrar tarea", // needs-review
    "everyday.reopen": "↩ Reabrir", // needs-review
    "everyday.closing": "Cerrando…", // needs-review
    "everyday.reopening": "Reabriendo…", // needs-review
    "everyday.delete-type-html": "Escribe <strong>delete</strong> para confirmar", // needs-review
    "everyday.delete-title-ph": "Escribe \"{section}\" para confirmar", // needs-review
    "everyday.delete-type-title-html": "Escribe <strong>{section}</strong> para confirmar", // needs-review
    "everyday.zip-desc-html": "Descarga los 12 archivos de memoria como archivos <strong>.md</strong> individuales dentro de un <strong>.zip</strong>. Son texto sin formato — se pueden leer con cualquier editor de texto.", // needs-review
    "everyday.zip-warning-html": "⚠ Este archivo <strong>no está cifrado</strong>. Cualquiera que acceda a él puede leer todo lo que hay en tu memoria. No lo guardes en un lugar inseguro.", // needs-review
    "everyday.zip-type-html": "Escribe <strong>unencrypted</strong> para confirmar que lo entiendes.", // needs-review
    "everyday.include-photos": "Incluir fotos", // needs-review
    "everyday.reset-warning-html": "⚠ Esto borra para siempre los 12 archivos de memoria y los sustituye por plantillas en blanco. <strong>No se puede deshacer.</strong> Exporta antes una copia de seguridad si quieres conservar algo.", // needs-review
    "everyday.reset-access-key-html": "Clave de Acceso <span class=\"settings-label-hint\">(de la instalación)</span>", // needs-review
    "everyday.reset-access-ph": "Pega tu Clave de Acceso", // needs-review
    "everyday.reset-type-html": "Escribe <strong>reset</strong> para confirmar", // needs-review
    "everyday.reset-name-html": "Nuevo nombre para este sistema <span class=\"settings-label-hint\">(opcional — déjalo en blanco para mantener el actual)</span>", // needs-review
    "everyday.export-desc-html": "Los 12 archivos de memoria se cifrarán y se descargarán como un archivo <strong>.whoszoo</strong>. Guarda tu contraseña en un lugar seguro — si la pierdes, no hay forma de recuperarla.", // needs-review
    "everyday.export-photos-hint": "Desmárcalo para un archivo más pequeño — tus fotos siguen a salvo en tu app.", // needs-review
    "everyday.import-warning": "⚠ Esto sobrescribirá para siempre tus archivos de memoria actuales. No se puede deshacer.", // needs-review
    "everyday.import-type-html": "Escribe <strong>overwrite</strong> para confirmar", // needs-review
    "everyday.import-confirm-ph": "Escribe \"overwrite\" para confirmar", // needs-review
    "everyday.delete-warn-archive": "⚠ Registro archivado — si lo eliminas, no se puede restaurar", // needs-review
    "everyday.delete-warn-cold": "⚠ Registro en la bóveda — si lo eliminas, no se puede restaurar", // needs-review
    "everyday.loop-closed": "Tarea cerrada ✓", // needs-review
    "everyday.loop-reopened": "Tarea reabierta", // needs-review
    "tidy.archive-ignored-title": "Ignorados del archivo", // needs-review
    "tidy.deep-ignored-title": "Ignorados de la bóveda", // needs-review
    "tidy.audit-ignored-title": "Ignorados de la auditoría", // needs-review
    "tidy.archive-ignored-empty": "Todavía no has descartado nada. Usa /archive-review y toca Omitir en cualquier sugerencia para añadirla aquí.", // needs-review
    "tidy.deep-ignored-empty": "Todavía no has descartado nada. Usa /deep-review y toca Omitir en cualquier sugerencia para añadirla aquí.", // needs-review
    "tidy.audit-ignored-empty": "Todavía no has descartado nada. Usa /audit y luego toca Ignorar en cualquier hallazgo para añadirlo aquí.", // needs-review
    "tidy.ignored-count-one": "{title} (1 entrada)", // needs-review
    "tidy.ignored-count-many": "{title} ({n} entradas)", // needs-review
    "tidy.auto-pruned": " · se limpiaron automáticamente {n} entradas huérfanas", // needs-review
    "tidy.ignored-load-failed": "No se pudo cargar la lista de ignorados: {error}", // needs-review
    "tidy.unignore": "Dejar de ignorar", // needs-review
    "tidy.removed": "Quitado", // needs-review
    "tidy.unignore-failed": "No se pudo dejar de ignorar: {error}", // needs-review
    "tidy.prune-ghosts": "Limpiar huérfanos", // needs-review
    "tidy.pruned-kept": "Se limpiaron {n} entradas huérfanas · quedan {kept}.", // needs-review
    "tidy.pruned": "Se limpiaron {n} entradas huérfanas.", // needs-review
    "tidy.prune-failed": "No se pudo limpiar: {error}", // needs-review
    "tidy.analyzing": "Analizando {label}...", // needs-review
    "tidy.analyzing-cold": "Analizando {label} en busca de registros para la bóveda...", // needs-review
    "tidy.label-all-files": "todos los archivos de memoria", // needs-review
    "tidy.label-all-archive": "todos los archivos archivados", // needs-review
    "tidy.label-deep": "a fondo", // needs-review
    "tidy.no-archive-candidates": "No se encontraron registros para archivar.", // needs-review
    "tidy.review-running": "Esa revisión sigue en marcha. Los resultados aparecerán aquí cuando termine.", // needs-review
    "tidy.no-cold-candidates": "No se encontraron registros para la bóveda.", // needs-review
    "tidy.archive-review-failed": "La revisión del archivo falló: {error}", // needs-review
    "tidy.deep-review-failed": "La revisión de la bóveda falló: {error}", // needs-review
    "tidy.candidates-found-one": "1 sugerencia encontrada — desplázate para revisarlas todas antes de elegir", // needs-review
    "tidy.candidates-found-many": "{n} sugerencias encontradas — desplázate para revisarlas todas antes de elegir", // needs-review
    "tidy.candidates-left-one": "1 sugerencia — desplázate para revisarlas todas antes de elegir", // needs-review
    "tidy.candidates-left-many": "{n} sugerencias — desplázate para revisarlas todas antes de elegir", // needs-review
    "tidy.select-all": "{file} — seleccionar los {n}", // needs-review
    "tidy.view": "Ver", // needs-review
    "tidy.hide": "Ocultar", // needs-review
    "tidy.skip": "Omitir", // needs-review
    "tidy.loading": "Cargando...", // needs-review
    "tidy.archiving-one": "Archivando 1 elemento...", // needs-review
    "tidy.archiving-many": "Archivando {n} elementos...", // needs-review
    "tidy.archived-list": "Archivados: {list}", // needs-review
    "tidy.failed-list": "⚠ Fallaron: {list}", // needs-review
    "tidy.archive-failed": "No se pudo archivar: {error}", // needs-review
    "tidy.moving-cold-one": "Moviendo 1 elemento a la bóveda...", // needs-review
    "tidy.moving-cold-many": "Moviendo {n} elementos a la bóveda...", // needs-review
    "tidy.moved-cold-list": "Movidos a la bóveda: {list}.", // needs-review
    "tidy.cold-tutorial-one": " Usa /recall para encontrarlo o /restore para recuperarlo. La insignia 🔐 de la cabecera muestra cuántos registros tienes en la bóveda y, al tocarla, los muestra todos.", // needs-review
    "tidy.cold-tutorial-many": " Usa /recall para encontrarlos o /restore para recuperar alguno. La insignia 🔐 de la cabecera muestra cuántos registros tienes en la bóveda y, al tocarla, los muestra todos.", // needs-review
    "tidy.cold-move-hiccup": "⚠ {names} no se movió — no se cambió ni se perdió nada. Es un fallo temporal del almacenamiento (Cloudflare KV a veces tarda en confirmar una escritura). Vuelve a ejecutar /deep y selecciónalo: esta vez funcionará.", // needs-review
    "tidy.error-detail": " Detalle del error: {detail}", // needs-review
    "tidy.cold-move-failed": "No se pudo mover a la bóveda: {error}", // needs-review
    "tidy.searching": "Buscando «{query}»...", // needs-review
    "tidy.searching-incl-archive": "Buscando «{query}» (incluido el archivo)...", // needs-review
    "tidy.searching-archived": "Buscando «{query}» en el archivo y la bóveda...", // needs-review
    "tidy.searching-all-tiers": "Buscando «{query}» en todos los niveles...", // needs-review
    "tidy.no-archived-match": "Ningún título archivado coincide con «{query}». Prueba /references {query} para buscar en el contenido.", // needs-review
    "tidy.no-heading": "Ningún título de registro coincide con «{query}». Prueba /references {query} para buscar en el contenido.", // needs-review
    "tidy.no-heading-archive": "Ningún título de registro coincide con «{query}». Para buscar en el contenido prueba /references {query} · para una revisión por criterios prueba /archive-review fragments deep {query}", // needs-review
    "tidy.no-heading-content": "Ningún título de registro coincide con «{query}». Prueba /references {query} para buscar en el contenido de los registros.{hint}", // needs-review
    "tidy.archive-hint": " · activa 📦 Archivo para incluir registros antiguos, o usa /recall para buscar en la bóveda", // needs-review
    "tidy.fallback-note": " (ningún título coincide — se muestran coincidencias en el contenido)", // needs-review
    "tidy.found-restore-one": "1 coincidencia para «{query}». Tócala para devolverla a la memoria activa:", // needs-review
    "tidy.found-restore-many": "{n} coincidencias para «{query}». Toca una para devolverla a la memoria activa:", // needs-review
    "tidy.found-archive-one": "1 coincidencia para «{query}»{note}. Tócala para archivarla:", // needs-review
    "tidy.found-archive-many": "{n} coincidencias para «{query}»{note}. Toca una para archivarla:", // needs-review
    "tidy.found-cold-one": "1 coincidencia para «{query}». Tócala para moverla a la bóveda:", // needs-review
    "tidy.found-cold-many": "{n} coincidencias para «{query}». Toca una para moverla a la bóveda:", // needs-review
    "tidy.found-compact": "{n} coincidencias para «{query}»{note}. Toca una para compactarla:", // needs-review
    "tidy.found-edit": "{n} coincidencias para «{query}»{note}. Toca una para editarla:", // needs-review
    "tidy.found-delete": "{n} coincidencias para «{query}»{note}. Toca una para eliminarla:", // needs-review
    "tidy.tier-active": "ACTIVO", // needs-review
    "tidy.tier-archive": "ARCHIVO", // needs-review
    "tidy.tier-cold": "BÓVEDA", // needs-review
    "tidy.tier-cold-storage": "BÓVEDA", // needs-review
    "tidy.restore-to-file": "¿Restaurar en {file}?", // needs-review
    "tidy.restore": "Restaurar", // needs-review
    "tidy.from-cold": "la bóveda", // needs-review
    "tidy.from-archive": "el archivo", // needs-review
    "tidy.restored-from": "«{section}» se restauró desde {from} → {to}. Ya está en tu memoria activa y se incluirá en todos los chats.", // needs-review
    "tidy.restore-failed": "No se pudo restaurar: {error}", // needs-review
    "tidy.unknown-error": "error desconocido", // needs-review
    "tidy.search-failed": "La búsqueda falló: {error}", // needs-review
    "tidy.move-to-file": "¿Mover a {file}?", // needs-review
    "tidy.archive-btn": "Archivar", // needs-review
    "tidy.archived-from": "«{section}» se archivó desde {file}.", // needs-review
    "tidy.move-to-cold-q": "¿Mover a la bóveda?", // needs-review
    "tidy.move-to-cold-btn": "Mover a la bóveda", // needs-review
    "tidy.moved-to-cold": "«{section}» se movió a la bóveda.{tutorial}", // needs-review
    "tidy.move-failed": "No se pudo mover: {error}", // needs-review
    "tidy.searching-refs": "Buscando menciones de «{query}» en todos los registros...", // needs-review
    "tidy.searching-refs-archive": "Buscando menciones de «{query}» en todos los registros (incluido el archivo)...", // needs-review
    "tidy.no-mentions": "Ningún registro menciona «{query}».{hint}", // needs-review
    "tidy.found-mentions-one": "1 registro menciona «{query}»:", // needs-review
    "tidy.found-mentions-many": "{n} registros mencionan «{query}»:", // needs-review
    "tidy.browsing": "Explorando {tier} › {file}…", // needs-review
    "tidy.browse-empty": "{tier} › {file} está vacío.", // needs-review
    "tidy.browse-count-one": "{tier} › {file} — 1 registro", // needs-review
    "tidy.browse-count-many": "{tier} › {file} — {n} registros", // needs-review
    "tidy.browse-failed": "No se pudo explorar: {error}", // needs-review
    "tidy.could-not-load-record": "No se pudo cargar el registro.", // needs-review
    "tidy.load-failed": "No se pudo cargar: {error}", // needs-review
    "tidy.restore-q": "¿Restaurar «{section}» en {file}?", // needs-review
    "tidy.to-active": "→ Activa", // needs-review
    "tidy.to-archive": "→ Archivo", // needs-review
    "tidy.to-cold": "→ Bóveda", // needs-review
    "tidy.restored-to-active-arrow": "«{section}» restaurado → memoria activa.", // needs-review
    "tidy.restored-to-archive-arrow": "«{section}» restaurado → archivo.", // needs-review
    "tidy.col-name": "Nombre", // needs-review
    "tidy.col-size": "Tamaño", // needs-review
    "tidy.browse-usage": "Uso: /browse [archive|cold] <people|loops|fragments|reflections>\n\nEjemplos: /browse people · /browse archive loops · /browse cold fragments\n\nConsejo: escribe /browse y usa las flechas ↑/↓ para elegir de la lista.", // needs-review
    "tidy.could-not-load-content": "(No se pudo cargar el contenido del registro.)", // needs-review
    "tidy.delete": "Eliminar", // needs-review
    "tidy.restore-to-active-opt": "Restaurar en la memoria activa", // needs-review
    "tidy.restore-to-archive-opt": "Restaurar en el archivo", // needs-review
    "tidy.use-in-chat": "Usar en el chat", // needs-review
    "tidy.restore-missing": "No se pudo restaurar: falta el archivo ({file}) o la sección ({section})", // needs-review
    "tidy.dest-active": "la memoria activa", // needs-review
    "tidy.dest-archive": "el archivo", // needs-review
    "tidy.restored-to": "«{section}» se restauró en {dest}.", // needs-review
    "tidy.save-empty": "No se pudo guardar: el registro no puede estar vacío.", // needs-review
    "tidy.saved-short": "Guardado", // needs-review
    "tidy.save-failed": "No se pudo guardar: {error}", // needs-review
    "tidy.loaded-from-cold": "🔐 «{section}» se cargó desde la bóveda — se queda en el chat hasta que toques borrar.", // needs-review
    "tidy.cold-file-label": "[bóveda]", // needs-review
    "tidy.loading-cold": "Cargando la bóveda...", // needs-review
    "tidy.cold-empty": "La bóveda está vacía. Usa /deep o /deep-review para mover registros aquí.", // needs-review
    "tidy.cold-total-one": "Bóveda — 1 registro", // needs-review
    "tidy.cold-total-many": "Bóveda — {n} registros", // needs-review
    "tidy.group-people": "Personas", // needs-review
    "tidy.group-loops": "Tareas", // needs-review
    "tidy.group-reflections": "Reflexiones", // needs-review
    "tidy.group-fragments": "Fragmentos", // needs-review
    "tidy.group-count-one": "{label} — 1 registro", // needs-review
    "tidy.group-count-many": "{label} — {n} registros", // needs-review
    "tidy.recall-tip": "Consejo: escribe /recall [nombre] para buscar por contenido en la bóveda", // needs-review
    "tidy.cold-browse-failed": "No se pudo explorar la bóveda: {error}", // needs-review
    "tidy.searching-cold": "Buscando «{query}» en la bóveda...", // needs-review
    "tidy.no-cold-match": "Ningún registro de la bóveda coincide con «{query}». Prueba /references {query} para buscar en la memoria activa y el archivo.", // needs-review
    "tidy.found-cold-records-one": "1 registro de la bóveda coincide con «{query}». Tócalo para verlo:", // needs-review
    "tidy.found-cold-records-many": "{n} registros de la bóveda coinciden con «{query}». Toca uno para verlo:", // needs-review
    "tidy.cold-search-failed": "La búsqueda en la bóveda falló: {error}", // needs-review
    "tidy.flush-none": "No hay entradas de diario de más de {days} días en reflections.md.", // needs-review
    "tidy.flush-moving-one": "Moviendo 1 entrada a archive_reflections.md...", // needs-review
    "tidy.flush-moving-many": "Moviendo {n} entradas a archive_reflections.md...", // needs-review
    "tidy.flush-archived-one": "1 entrada archivada en archive_reflections.md.", // needs-review
    "tidy.flush-archived-many": "{n} entradas archivadas en archive_reflections.md.", // needs-review
    "tidy.flush-failed-list": "⚠ {n} fallaron: {list}", // needs-review
    "tidy.flush-failed": "No se pudieron mover las entradas: {error}", // needs-review
    "tidy.flush-confirm-one": "1 entrada de diario de más de {days} días — ¿moverla al archivo?\n\nEntrada que se moverá:\n{list}", // needs-review
    "tidy.flush-confirm-many": "{n} entradas de diario de más de {days} días — ¿moverlas todas al archivo?\n\nEntradas que se moverán:\n{list}", // needs-review
    "tidy.flush-download-move": "Descargar zip + Mover", // needs-review
    "tidy.flush-move-n": "Mover {n} al archivo", // needs-review
    "tidy.cancelled": "Cancelado.", // needs-review
    "tidy.audit-running-quick": "Ejecutando la auditoría rápida en {scope}...", // needs-review
    "tidy.audit-failed": "La auditoría falló: {error}", // needs-review
    "tidy.audit-estimate-failed": "No se pudo estimar el coste: {error}", // needs-review
    "tidy.audit-deep-confirm": "⚡ ¿Ejecutar el análisis a fondo?\n\nAlcance: {scope} · {records} registros en {files} archivos\nCoste estimado: {cost} (límite: {cap})\n\nAñade Casi duplicados (evaluados por Haiku) y Nombres que no coinciden (gratis, sin IA) a lo que encuentra el análisis rápido.", // needs-review
    "tidy.audit-large": "⚠ Es una auditoría grande. Plantéate ejecutar primero /audit deep archived para limpiar la memoria activa y el archivo antes de revisar la bóveda con /audit deep all.", // needs-review
    "tidy.audit-deep-cancelled": "Análisis a fondo cancelado — no se hizo ninguna llamada a la API.", // needs-review
    "tidy.audit-run-deep": "Ejecutar análisis a fondo", // needs-review
    "tidy.audit-run-deep-estimate": "Ejecutar análisis a fondo (estimar coste)", // needs-review
    "tidy.audit-running-deep": "Ejecutando el análisis a fondo en {scope}...", // needs-review
    "tidy.audit-deep-failed": "El análisis a fondo falló: {error}", // needs-review
    "tidy.audit-last": "Última auditoría: {time}", // needs-review
    "tidy.audit-first": "Primera auditoría de esta memoria.", // needs-review
    "tidy.audit-header-quick-one": "Auditoría de memoria (análisis rápido, gratis) — 1 hallazgo · alcance: {scope}", // needs-review
    "tidy.audit-header-quick-many": "Auditoría de memoria (análisis rápido, gratis) — {n} hallazgos · alcance: {scope}", // needs-review
    "tidy.audit-header-deep-one": "Auditoría de memoria (análisis a fondo) — 1 hallazgo · alcance: {scope}", // needs-review
    "tidy.audit-header-deep-many": "Auditoría de memoria (análisis a fondo) — {n} hallazgos · alcance: {scope}", // needs-review
    "tidy.audit-skipped": "{icon} {label} (omitido — solo en el análisis a fondo)", // needs-review
    "tidy.cat.broken-characters": "Caracteres dañados", // needs-review
    "tidy.cat.format-violations": "Errores de formato", // needs-review
    "tidy.cat.date-inconsistencies": "Fechas incoherentes", // needs-review
    "tidy.cat.duplicate-headers": "Títulos duplicados", // needs-review
    "tidy.cat.near-duplicates": "Casi duplicados", // needs-review
    "tidy.cat.name-mismatches": "Nombres que no coinciden", // needs-review
    "tidy.cat.photo-issues": "Problemas con fotos", // needs-review
    "tidy.audit-copy": "  (copia {i} de {n})", // needs-review
    "tidy.audit-line": " — línea {n}", // needs-review
    "tidy.audit-heading": "{file} → título: «{section}»", // needs-review
    "tidy.audit-expected": "Se esperaba: {value}", // needs-review
    "tidy.audit-header-vs-created": "Fecha del título {header} ≠ Creado {created}", // needs-review
    "tidy.audit-stale-due": "Sigue abierto con fecha límite pasada ({due})", // needs-review
    "tidy.audit-dup-detail": "El mismo título aparece más de una vez en este archivo. Abre cada copia y combínalas o elimina las sobrantes.", // needs-review
    "tidy.audit-open-name": "Abrir: {name}", // needs-review
    "tidy.audit-open": "Abrir", // needs-review
    "tidy.audit-ignore": "Ignorar", // needs-review
    "tidy.audit-ignored": "Ignorado", // needs-review
    "tidy.audit-ignore-failed": "No se pudo guardar como ignorado: {error}", // needs-review
    "tidy.deleting": "Eliminando…", // needs-review
    "tidy.deleted": "Eliminado", // needs-review
    "tidy.audit-cannot-open": "No se puede abrir — falta la referencia del archivo o la sección.", // needs-review
    "tidy.audit-open-manually": "Abre {file} → {section} a mano.", // needs-review
    "tidy.scanning-verbose": "Buscando registros extensos en {file}...", // needs-review
    "tidy.no-verbose": "No hay registros extensos — la memoria está bien compacta.", // needs-review
    "tidy.compact-review-failed": "La revisión de compactación falló: {error}", // needs-review
    "tidy.compact-count-one": "1 registro extenso encontrado — toca Cargar para elegir el nivel de compactación", // needs-review
    "tidy.compact-count-many": "{n} registros extensos encontrados — toca Cargar en cada uno para elegir el nivel de compactación", // needs-review
    "tidy.load": "Cargar", // needs-review
    "tidy.collapse": "▲ Contraer", // needs-review
    "tidy.smaller": "~{n}% más corto", // needs-review
    "tidy.compact-level": "Nivel de compactación:", // needs-review
    "tidy.level-normal": "Normal", // needs-review
    "tidy.level-medium": "Medio", // needs-review
    "tidy.level-high": "Alto", // needs-review
    "tidy.level-warn-medium": "Las entradas antiguas de la cronología se resumirán. Revísalo con cuidado.", // needs-review
    "tidy.level-warn-high": "⚠ Agresivo — deja solo lo esencial. Revisa cada línea antes de guardar.", // needs-review
    "tidy.before": "ANTES", // needs-review
    "tidy.after": "DESPUÉS — edita abajo", // needs-review
    "tidy.could-not-load-original": "No se pudo cargar el original.", // needs-review
    "tidy.no-compaction": "(No hace falta compactar en este nivel)", // needs-review
    "tidy.error": "Error: {error}", // needs-review
    "tidy.compacting-one": "Compactando 1 sección...", // needs-review
    "tidy.compacting-many": "Compactando {n} secciones...", // needs-review
    "tidy.compacted": "Compactados: {list} · {kb} KB menos en la memoria de trabajo", // needs-review
    "tidy.val-empty": "No se puede guardar un contenido vacío.", // needs-review
    "tidy.val-first-line": "La primera línea debe ser el título ## con un nombre — p. ej. «## {title}»", // needs-review
    "tidy.val-header-changed": "El título ha cambiado — deja «## {title}» como primera línea", // needs-review
    "tidy.val-too-short": "El contenido parece demasiado corto — puede que se haya borrado sin querer", // needs-review
    "tidy.tier-label-active": "Activa", // needs-review
    "tidy.tier-label-archive": "Archivo", // needs-review
    "tidy.tier-label-cold": "Bóveda", // needs-review
    "tidy.move-to-tier": "¿Mover a {tier}?", // needs-review
    "tidy.save-failed-short": "No se pudo guardar.", // needs-review
    "tidy.save-before-move-failed": "No se pudo guardar antes de mover.", // needs-review
    "tidy.move-failed-short": "No se pudo mover.", // needs-review
    "tidy.unsupported-move": "Este cambio de nivel no está disponible.", // needs-review
    "tidy.moved-to-tier": "«{section}» se movió a {tier}.", // needs-review
    "tidy.close-failed": "No se pudo cerrar: {error}", // needs-review
    "tidy.reopen-failed": "No se pudo reabrir: {error}", // needs-review
    "tidy.not-found": "No se encontró «{section}».", // needs-review
    "tidy.find-none": "Sin coincidencias", // needs-review
    "tidy.find-pos": "{i} de {n} · «{word}»", // needs-review
    "tidy.health-stat": "**{active}K activa + {archive}K archivo · {pct}% del presupuesto de Claude en total.**", // needs-review
    "tidy.health-intro-a": "📦 Tu memoria empieza a llenarse — {stat}\n\nLa memoria de WhosWhoZoo tiene tres niveles — es buen momento para conocer el segundo.\n\n  • Activa — lo que se carga en cada chat\n  • Archivo — registros antiguos, que solo se cargan con 📦 Archivo activado\n  • Bóveda — se puede buscar siempre, nunca se carga solo (volveremos a esto cuando lo necesites)\n\nCuando la memoria activa se llena, tienes varias formas de hacer sitio:\n\n  • /archive-review — la IA sugiere registros para pasar al archivo\n  • /compact-review — la IA sugiere registros extensos que puedes acortar\n  • /browse people (o cualquier archivo) — ve todos los registros ordenados por tamaño\n  • Abre cualquier registro con /edit [nombre] y toca → Archivo para moverlo a mano\n\nSin prisa. Hazlo cuando tengas cinco minutos.", // needs-review
    "tidy.health-intro-ab": "📦 Tu memoria se está llenando — {stat}\n\nYa has empezado a archivar (bien — ese es el segundo nivel). Es buen momento para conocer el tercero:\n\n  • Activa + Archivo — lo que ya conoces\n  • **Bóveda** — se guarda para siempre, se busca con /recall, nunca se carga solo. Sin límite de tamaño.\n\nDos caminos desde aquí:\n\n  • /archive-review — pasa más registros activos al archivo\n  • /deep-review — pasa registros antiguos del archivo a la bóveda\n\nPara ver lo que tienes: /browse archive people muestra las personas archivadas ordenadas por tamaño. Desde cualquier ventana de /edit [nombre], el botón → Bóveda mueve un registro directamente. Siguen siendo tuyos — /recall [nombre o tema] encuentra al instante cualquier cosa en la bóveda.", // needs-review
    "tidy.health-intro-b": "📦 Ya tienes un archivo considerable — {stat}\n\nHas ido archivando con regularidad. El tercer nivel es lo que permite seguir creciendo a largo plazo:\n\n**Bóveda** — registros que conservas pero que nunca se cargan solos. Se buscan con /recall [nombre o tema]. **Sin límite.**\n\nTres formas de empezar:\n\n  • /deep-review — la IA señala registros del archivo para mover\n  • /browse archive people — ve los registros archivados ordenados por tamaño y elige los más grandes\n  • /edit [nombre] → toca → Bóveda para mover uno directamente\n\nNo se borra nada. /recall lo recupera; /restore [nombre] deshace un movimiento.", // needs-review
    "tidy.nudge-stat": "{pct}% en total ({active}K activa + {archive}K archivo)", // needs-review
    "tidy.nudge-info-a": "📦 Memoria al {stat}. Usa /archive-review para ver sugerencias, o /browse para ver los registros por tamaño.", // needs-review
    "tidy.nudge-info-ab": "📦 Memoria al {stat}. /archive-review para pasar de activa → archivo, o /deep-review para empezar a pasar del archivo → bóveda.", // needs-review
    "tidy.nudge-info-b": "📦 Memoria al {stat}. /deep-review para pasar lo más antiguo del archivo a la bóveda. /browse archive para verlo por tamaño.", // needs-review
    "tidy.nudge-warn-a": "⚠ Memoria al {stat}. La memoria activa se está llenando — usa /archive-review o /compact-review para hacer sitio.", // needs-review
    "tidy.nudge-warn-ab": "⚠ Memoria al {stat}. /archive-review y /deep-review ayudan. Usa /restore [nombre] si mueves algo por error.", // needs-review
    "tidy.nudge-warn-b": "⚠ Memoria al {stat}. Ejecuta /deep-review pronto — el total está cerca del límite de Claude. /browse archive muestra lo más grande.", // needs-review
    "tidy.nudge-crit-a": "🚨 Memoria al {stat}. A punto de llegar al límite de contexto de Claude. Ejecuta ya /archive-review para pasar registros al archivo.", // needs-review
    "tidy.nudge-crit-ab": "🚨 Memoria al {stat}. Si activas el Archivo, se superará la ventana de contexto de Claude. Ejecuta ya /archive-review y /deep-review.", // needs-review
    "tidy.nudge-crit-b": "🚨 Memoria al {stat}. Si activas el Archivo, se superará la ventana de contexto de Claude y tu mensaje fallará. Ejecuta ya /deep-review.", // needs-review
    "help.summary-intro": "Escribe / para ver todos los comandos con su descripción.", // needs-review
    "help.most-useful": "Los más útiles:", // needs-review
    "help.line-edit": "/edit [búsqueda]    — ver y editar registros (gratis)", // needs-review
    "help.line-references": "/references [tema]  — buscar en toda la memoria", // needs-review
    "help.line-archive": "/archive [búsqueda] — mover un registro al archivador", // needs-review
    "help.line-recall": "/recall [búsqueda]  — ver o buscar en la bóveda", // needs-review
    "help.line-costs": "/costs              — ver tu gasto en la API", // needs-review
    "help.line-cls": "/cls                — borrar el chat", // needs-review
    "help.no-internet": "Claude solo responde a partir de tus archivos de memoria; no tiene acceso a internet.", // needs-review
    "help.full-link": "Referencia completa de comandos y guía de costos →", // needs-review
    "security.title": "Historial de inicios de sesión:", // needs-review
    "security.none": "Todavía no hay inicios de sesión registrados.", // needs-review
    "security.unknown-location": "ubicación desconocida", // needs-review
    "security.count-one": "{n} sesión (se guardan hasta 20). Ubicación según la geolocalización de Cloudflare.", // needs-review
    "security.count-many": "{n} sesiones (se guardan hasta 20). Ubicación según la geolocalización de Cloudflare.", // needs-review
    "security.load-failed": "No se pudo cargar el historial de inicios de sesión: {error}", // needs-review
    "contacts.none": "No se encontraron contactos en {file}. Asegúrate de que sea una exportación vCard (.vcf) o CSV de tu app de contactos.", // needs-review
    "contacts.warn-tokens": "\nTokens añadidos (estimación): ~{n}.", // needs-review
    "contacts.warn-batch": " Si la memoria está casi llena, plantéate importar un grupo más pequeño.", // needs-review
    "contacts.found-one": "Se encontró 1 contacto en {file}.{warn}", // needs-review
    "contacts.found-many": "Se encontraron {n} contactos en {file}.{warn}", // needs-review
    "contacts.import-btn": "Importar {n}", // needs-review
    "contacts.importing": "Importando {i} / {n}…", // needs-review
    "contacts.importing-name": "Importando {i} / {n} — {name}", // needs-review
    "contacts.added-one": "1 registro nuevo añadido", // needs-review
    "contacts.added-many": "{n} registros nuevos añadidos", // needs-review
    "contacts.skipped": "ya existían (omitidos): {n}", // needs-review
    "contacts.failed": "con error: {n}", // needs-review
    "contacts.done": "✓ Importación terminada — {parts}. Escribe /edit para ver o actualizar cualquier registro.", // needs-review
    "everyday.saved-next": "Guardado. Siguiente cambio — {i} de {n}. Toca Guardar o dime qué cambiar.", // needs-review
    "everyday.saved-plain": "Guardado.", // needs-review
    "everyday.op-warnings": " · ⚠ Avisos: {list}", // needs-review
    "everyday.reopened-updated": "Reabierto y actualizado — {file} ✓{warn}\n\n{summary}", // needs-review
    "everyday.saved-confirmed": "Guardado y comprobado — {file} ✓{warn}\n\n{summary}", // needs-review
    "everyday.saved-not-visible": "Guardado — {file} (se guardó, pero la sección aún no aparece al volver a leerla)", // needs-review
    "everyday.saved-unverified": "Guardado — {file} (no se pudo comprobar; revisa tu conexión)", // needs-review
    "everyday.saved-no-readback": "Guardado · no se pudo comprobar volviendo a leer", // needs-review
    "everyday.saved-verified": "Guardado y comprobado.", // needs-review
    "everyday.closed-loop-exists": "Ya existe una tarea cerrada llamada «{title}». Puedes abrirla para reabrirla o revisarla, o pedirme que cree una lista nueva con otro nombre.", // needs-review
    "everyday.couldnt-save": "No se pudo guardar: {error}", // needs-review
    "everyday.couldnt-save-create": "No se pudo guardar: {error}\n\nPídeme primero que cree un registro nuevo para {name} y luego podré añadirle cosas.", // needs-review
    "everyday.this-person": "esta persona", // needs-review
    "everyday.cancelled-nothing": "Cancelado — no se guardó nada.", // needs-review
    "everyday.back-unsaved": "Tienes cambios aquí. Toca primero Guardar o Cancelar.", // needs-review
    "everyday.back-busy": "Todavía en curso. Espera un momento.", // needs-review
    "everyday.cancelled-more": "Cancelado — no se guardó nada. También se descartaron los demás cambios propuestos.", // needs-review
    "everyday.checklist-failed": "No se pudo actualizar: {error}", // needs-review
    "everyday.delete-photo": "Eliminar foto", // needs-review
    "everyday.photo-r2-missing": "El almacenamiento de fotos (R2) no está configurado en tu worker.", // needs-review
    "everyday.upload-failed": "No se pudo subir: {error}", // needs-review
    "everyday.src-view": "🔗 Ver fuentes", // needs-review
    "everyday.src-checking": "🔗 Comprobando fuentes…", // needs-review
    "everyday.src-finding": "🔗 Buscando fuentes…", // needs-review
    "everyday.src-relabeled-one": "La respuesta citó {names}, que no es un registro de tus notas. Estos registros coinciden con lo que dijo — puede que no sean exactamente de donde salió.", // needs-review
    "everyday.src-relabeled-many": "La respuesta citó {names}, que no son registros de tus notas. Estos registros coinciden con lo que dijo — puede que no sean exactamente de donde salió.", // needs-review
    "everyday.src-none": "Esta respuesta no usó ningún registro concreto.", // needs-review
    "everyday.src-guessed": "Esta respuesta no citó fuentes. Estos registros solo coinciden con nombres que menciona — puede que no sean de donde salió.", // needs-review
    "everyday.src-unverified-one": "Ahora mismo no se pudo comprobar uno de estos con tus notas.", // needs-review
    "everyday.src-unverified-many": "Ahora mismo no se pudieron comprobar {n} de estos con tus notas.", // needs-review
    "everyday.src-ambiguous": "La respuesta citó {names}, que no apunta a un único registro, así que no se sabe a cuál se refería.", // needs-review
    "everyday.src-missing-one": "La respuesta citó este registro, pero no aparece en tus notas: {names}. Toma con cautela lo que dijo sobre él.", // needs-review
    "everyday.src-missing-many": "La respuesta citó estos registros, pero no aparecen en tus notas: {names}. Toma con cautela lo que dijo sobre ellos.", // needs-review
    "everyday.journal-usage": "Uso: /journal <tu entrada>\n\nO mantén pulsado el orbe en el modo conversación para empezar un diario por voz.", // needs-review
    "everyday.polishing": "Puliendo la entrada...", // needs-review
    "everyday.journal-summary": "Entrada de diario · {summary}", // needs-review
    "everyday.journal-summary-date": "Entrada de diario · {date} {time}", // needs-review
    "everyday.cmd-partial": "Parece que empezaste a escribir un comando. Escribe algunas letras más y usa ↑/↓ para elegir del menú, o /help para ver la lista completa.", // needs-review
    "everyday.cmd-unknown": "Comando desconocido: {cmd}\n\nEscribe / y usa las flechas ↑/↓ para elegir del menú, o /help para ver la lista completa. Si querías enviar «{cmd}» como texto, quita la barra del principio.", // needs-review
    "everyday.cache-new": "⚡ sesión nueva", // needs-review
    "model.quick": "Rápido", // needs-review
    "model.thorough": "A fondo", // needs-review
    "everyday.badge-full": "{pct} lleno", // needs-review
    "header.vault": "Bóveda", // needs-review
    "everyday.vault-in-context": "registro de la bóveda en el chat", // needs-review
    "everyday.vault-clear": "quitar", // needs-review
    "everyday.cache-hit": "💾 más barato", // needs-review
    "cmd.cost-legend": "¢ cuesta unos pocos céntimos como máximo · $ cuesta más o menos lo que un mensaje del chat", // needs-review
    "notes.title": "Mis notas", // needs-review
    "notes.search": "Buscar en todas las notas", // needs-review
    "notes.all": "Todas", // needs-review
    "notes.back": "Volver", // needs-review
    "notes.edit": "Editar", // needs-review
    "notes.ask": "Preguntar sobre esto", // needs-review
    "notes.ask-start": "Sobre {title}:", // needs-review
    "notes.empty": "Todavía no hay nada aquí.", // needs-review
    "notes.no-match": "No hay coincidencias.", // needs-review
    "notes.archived": "Archivada", // needs-review
    "notes.archive-off": "Las notas archivadas no están incluidas. Para añadirlas, activa 📦 Archivo en el chat.", // needs-review
    "notes.closed": "Cerradas", // needs-review
    "notes.due": "Vence el {date}", // needs-review
    "notes.due-today": "Vence hoy", // needs-review
    "notes.overdue": "Atrasada: vencía el {date}", // needs-review
    "notes.tasks-done": "{done} de {total} hechas", // needs-review
    "notes.load-failed": "No se pudieron cargar tus notas: {error}", // needs-review
    "menu.title": "Menú", // needs-review
    "menu.loops": "Tareas pendientes", // needs-review
    "menu.loops-none": "No hay tareas pendientes ahora mismo.", // needs-review
    "menu.journal": "Diario", // needs-review
    "menu.vault": "Buscar en la bóveda", // needs-review
    "menu.clean": "Ordenar la memoria", // needs-review
    "menu.transfer": "Enviar a mi otro dispositivo", // needs-review
    "menu.help": "Ayuda", // needs-review
    "menu.journal-write": "Escribir una entrada", // needs-review
    "menu.journal-past": "Entradas anteriores", // needs-review
    "menu.clean-check": "Buscar problemas", // needs-review
    "menu.clean-archive": "Mover registros antiguos al archivo", // needs-review
    "menu.clean-shorten": "Acortar registros largos", // needs-review
    "menu.clean-vault": "Mover registros antiguos a la bóveda", // needs-review
    "everyday.analyzing-verbosity": "Analizando si «{section}» es demasiado extenso...", // needs-review
    "everyday.updates-ready-many": "{n} cambios de memoria listos — revisando 1 de {n}. Toca Guardar o dime qué cambiar.", // needs-review
    "everyday.update-ready": "Cambio de memoria listo — toca Guardar o dime qué cambiar.", // needs-review

    // ---- Photo UI ----
    "photo.strip.label":         "Fotos ({n})", // needs-review
    "photo.strip.add":           "Añadir foto", // needs-review

    // ---- Audit actions ----
    "audit.btn-delete-r2":       "Eliminar de R2", // needs-review
    "audit.btn-open-record":     "Abrir registro", // needs-review
  },

  fr: {
    // ---- Setup screen ----
    "setup.subtitle-new":       "Connectez votre mémoire pour commencer.", // needs-review
    "setup.subtitle-recovery":  "Entrez votre Clé d'Accès pour réinitialiser votre phrase secrète.", // needs-review
    "setup.privacy-note":       "Vos notes sont stockées dans votre propre compte privé — jamais utilisées pour entraîner l'IA, et elles ne nous sont jamais transmises.", // needs-review
    "setup.label-worker-url":   "URL du Worker",
    "setup.label-access-key":   "Clé d'Accès",
    "setup.label-access-key-hint": "(depuis la configuration)", // needs-review
    "setup.label-passphrase":   "Choisissez une phrase secrète",
    "setup.label-confirm":      "Confirmer la phrase secrète",
    "setup.ph-worker-url":      "https://votre-worker.workers.dev", // needs-review
    "setup.ph-access-key":      "Collez votre clé d'accès",
    "setup.ph-passphrase":      "Au moins 12 caractères",
    "setup.ph-confirm":         "Confirmer la phrase secrète",
    "setup.btn-setup":          "Configurer",
    "setup.btn-setup-loading":  "Configuration…",
    "setup.link-how":           "Comment ça fonctionne ? →",

    // ---- Login screen ----
    "login.subtitle-new-visitor": "WhosWhoZoo est une application de mémoire personnelle — chaque utilisateur a sa propre copie. Connectez-vous si c'est la vôtre, ou visitez whoszoo.app pour configurer la vôtre.", // needs-review
    "login.subtitle-returning": "Bon retour. Entrez votre phrase secrète pour continuer.", // needs-review
    "login.label-passphrase":   "Phrase secrète",
    "login.ph-passphrase":      "Entrez votre phrase secrète",
    "login.btn-unlock":         "Déverrouiller",
    "login.btn-unlock-loading": "Déverrouillage…",
    "login.btn-biometric":      "Utiliser l'empreinte digitale",
    "login.btn-forgot":         "Phrase oubliée ? Utilisez la clé d'accès pour réinitialiser →", // needs-review

    // ---- Settings panel ----
    "settings.title":           "Paramètres",
    "settings.btn-back":        "← Retour à l'app",
    "settings.btn-change-passphrase": "Changer la phrase secrète",
    "settings.btn-signout":     "Se déconnecter",
    "settings.btn-help":        "Aide et documentation",
    "settings.btn-share":       "Recommander WhosWhoZoo à un ami", // needs-review
    "settings.share-message":   "WhosWhoZoo — une appli de mémoire personnelle. Je lui confie ce qui mérite d'être retenu — des personnes, des conversations, des choses en suspens — et je le lui redemande plus tard.",  // needs-review
    "settings.share-copied":    "Message copié — le lien pointe vers whoszoo.app", // needs-review
    "settings.share-failed":    "Copie impossible — le lien est whoszoo.app", // needs-review
    "settings.access-key-note": "La clé d'accès peut être changée sur <a href='https://whoszoo.app/setup' target='_blank' rel='noopener'>whoszoo.app/setup</a>", // needs-review
    "settings.label-voice":     "Saisie vocale",
    "settings.opt-auto":        "Auto",
    "settings.opt-whisper":     "Whisper (précis)",
    "voice.privacy.body":       "🎙 Une précision avant votre première session vocale : le mode Auto est rapide et gratuit, mais sur Chrome et Edge il envoie votre extrait au service vocal de Google, et non via votre propre Worker. Pour les questions du quotidien, le compromis est raisonnable. Vous allez parler de quelque chose de confidentiel ? Whisper transmet l'audio via votre Worker au service d'IA de Cloudflare, qui ne s'en sert pas pour l'entraînement et ne le conserve pas — couvert par le quota quotidien gratuit de Cloudflare. Vous pouvez changer à tout moment dans Paramètres → Saisie vocale.", // needs-review
    "voice.privacy.switch":     "🔒 Utiliser Whisper", // needs-review
    "voice.privacy.keep":       "⚡ Garder Auto", // needs-review
    "voice.privacy.switched":   "Passé à Whisper", // needs-review
    "settings.label-whisper-lang": "Langue vocale", // needs-review
    "settings.label-autolock":  "Verrouillage auto",
    "settings.opt-never":       "Jamais",
    "settings.opt-on":          "Activé", // needs-review
    "settings.opt-off":         "Désactivé", // needs-review
    "settings.label-cap":       "Plafond de dépenses quotidien",
    "settings.label-theme": "Apparence", // needs-review
    "settings.opt-dark": "Sombre", // needs-review
    "settings.opt-light": "Clair", // needs-review
    "settings.opt-device": "Comme mon appareil", // needs-review
    "settings.label-token-saver":  "Oublier les échanges vocaux", // needs-review
    "settings.hint-token-saver":   "Repart d'une conversation neuve chaque fois que vous quittez le mode vocal, ce qui rend les réponses moins chères. Votre mémoire ne change pas.", // needs-review
    "settings.label-language":  "Langue",
    "settings.toggle-advanced": "Avancé",
    "settings.toggle-apikeys":  "Clés API",
    "settings.label-worker-url-adv":  "URL du Worker",
    "settings.hint-worker-url-adv":   "Ne changez ceci que si vous avez redéployé à une nouvelle adresse.", // needs-review
    "settings.btn-test-save":         "Tester et enregistrer",
    "settings.btn-test-save-loading": "Test en cours…",
    "settings.hint-apikeys":    "Écriture seule — les valeurs sont stockées sur votre worker. Laissez vide pour conserver la clé actuelle.", // needs-review
    "settings.apikey-source-setup": "✓ Utilisation de la clé d'installation",
    "settings.apikey-source-app":   "✓ Utilisation de la clé enregistrée ici",
    "voice.allowance-exhausted":   "L'allocation vocale gratuite de Cloudflare est épuisée pour aujourd'hui. Les réponses continuent en texte et la saisie vocale est suspendue jusqu'à demain ; écrivez plutôt.", // needs-review
    "voice.ai-not-configured":     "La voix a besoin de la connexion IA de Cloudflare. Lancez la mise à jour sur whoszoo.app/setup pour l'ajouter.", // needs-review
    "voice.recording-kept":        "Cet enregistrement du journal n'a pas pu être transcrit, il a donc été conservé. Enregistrez-le ci-dessous, puis saisissez-le ou dictez-le à nouveau plus tard.", // needs-review
    "voice.recording-download":    "⬇ Enregistrer l'audio", // needs-review
    "voice.fallback-credits":      "Vos crédits ElevenLabs sont épuisés : les réponses utilisent Asteria ou Orion pour l'instant. Rechargez sur elevenlabs.io, ou choisissez Asteria ou Orion dans les réglages.", // needs-review
    "voice.fallback-error":        "ElevenLabs n'a pas répondu : cette réponse a utilisé Asteria ou Orion.", // needs-review
    "voice.credits-exhausted":     "Vos crédits ElevenLabs sont épuisés, et la voix gratuite Cloudflare du jour aussi. Les réponses s'affichent en texte jusqu'à votre recharge sur elevenlabs.io ou jusqu'au renouvellement du quota à minuit UTC.", // needs-review
    "voice.unavailable":           "ElevenLabs n'a pas répondu et la voix gratuite Cloudflare n'est pas disponible non plus pour le moment. Les réponses s'affichent en texte pour l'instant.", // needs-review
    "voice.reload-needed":         "Le mode vocal doit être actualisé : rechargez la page.", // needs-review
    "settings.apikey-not-configured": "Non configuré",
    "settings.apikey-btn-save":         "Enregistrer",
    "settings.apikey-btn-save-loading": "Enregistrement…",
    "settings.apikey-btn-clear":         "Supprimer le remplacement",
    "settings.apikey-btn-clear-loading": "Suppression…",
    "settings.apikey-cleared":   "Supprimé — utilisation de la clé d'installation.",
    "settings.apikey-enter-value": "Entrez une valeur de clé.",
    "settings.apikey-saved":     "Enregistré.",
    "settings.fingerprint-unavailable": "Déverrouillage par empreinte",
    "settings.fingerprint-unavailable-badge": "non disponible sur ce navigateur",
    "settings.fingerprint-setup": "Configurer le déverrouillage par empreinte",
    "settings.fingerprint-remove-badge": "✓ Supprimer",
    "settings.btn-install":         "Installer sur l’écran d’accueil", // needs-review
    "settings.install-done-badge": "✓ Installée", // needs-review
    "settings.install-retry":      "Pas encore prêt sur cette page — essayez de recharger.", // needs-review
    "settings.fingerprint-setup-loading": "Configuration…",

    // ---- Change passphrase sub-form ----
    "cp.label-current":  "Phrase secrète actuelle",
    "cp.label-new":      "Nouvelle phrase secrète",
    "cp.label-confirm":  "Confirmer la nouvelle phrase secrète",
    "cp.ph-current":     "Phrase secrète actuelle",
    "cp.ph-new":         "Au moins 12 caractères",
    "cp.ph-confirm":     "Confirmer la nouvelle phrase secrète",
    "cp.btn-update":     "Mettre à jour la phrase secrète",
    "cp.btn-back":       "← Retour aux paramètres",

    // ---- Installer link ----
    "install.get-title": "Configurer →", // needs-review
    "install.get-sub":   "whoszoo.app — assistant de configuration, guide d'installation et fonctionnement", // needs-review

    // ---- Loading screen ----
    "loading.text": "Chargement de vos souvenirs...",

    // ---- Chat UI ----
    "chat.cold-storage-cleared": "Enregistrement du coffre-fort supprimé du contexte.",
    "chat.cleared":              "Chat effacé. La mémoire est toujours chargée.",
    "chat.biometric-offer":      "Activez le déverrouillage par empreinte pour vous connecter sans saisir votre phrase la prochaine fois.", // needs-review
    "chat.input-placeholder":    "Interrogez votre mémoire...", // needs-review
    "chat.attach-placeholder":   "Ajoutez des instructions pour le fichier joint...", // needs-review
    "chat.last-login":           "Connexion précédente : {time}", // needs-review
    "chat.bulk-since-login":     "⚠ {count} export/import de données depuis votre dernière connexion : {actions}. Si ce n'était pas vous, changez votre phrase secrète maintenant.", // needs-review
    "security.method.passphrase":"phrase secrète", // needs-review
    "security.method.biometric": "biométrique", // needs-review
    "security.method.setup":     "configuration initiale", // needs-review
    "security.method.recovery":  "récupération par clé d'accès", // needs-review
    "security.method.failed":    "tentative échouée", // needs-review
    "security.method.export":    "export chiffré", // needs-review
    "security.method.export-plain":"export NON CHIFFRÉ (texte brut)", // needs-review
    "security.method.import":    "import (mémoire écrasée)", // needs-review
    "modal.reauth-title":        "Confirmez votre identité", // needs-review
    "modal.reauth-desc":         "Cette action crée ou restaure une copie complète de votre mémoire. Entrez votre phrase secrète pour continuer.", // needs-review
    "modal.reauth-ph":           "Entrez votre phrase secrète", // needs-review
    "modal.reauth-wrong":        "Phrase secrète incorrecte.", // needs-review
    "chat.audit-ignored-time":   "· ignoré {time}", // needs-review
    "chat.photo-one-at-a-time":    "⚠ Veuillez ajouter les photos une à une — joignez une image par message et demandez-moi de la sauvegarder.", // needs-review
    "chat.photo-data-unavailable": "⚠ Données de la photo non disponibles — joignez la photo et réessayez.", // needs-review
    "chat.photo-r2-required":      "⚠ Les photos nécessitent le stockage R2. Voir Aide → Configuration R2 — c'est gratuit sur le niveau gratuit de Cloudflare.", // needs-review
    "chat.photo-upload-failed":    "⚠ Échec de l'envoi de la photo : {error}", // needs-review
    "chat.photo-added":            "📷 Photo ajoutée à l'enregistrement de {name}.", // needs-review
    "chat.photo-saved-partial":    "⚠ Photo enregistrée mais impossible de mettre à jour l'enregistrement de {name} : {error}. Ajoutez manuellement – Photo: {filename} dans leur section ### Photos.", // needs-review
    "chat.photo-save-failed":      "⚠ Échec de la sauvegarde de la photo : {error}", // needs-review
    "chat.photo-zip-summary":      "ZIP exporté — {done}/{total} photo(s) incluse(s).", // needs-review
    "chat.photo-restore-progress": "Restauration des photos ({done} sur {total})…", // needs-review
    "chat.photo-restore-all":      "{n} photo(s) restaurée(s)", // needs-review
    "chat.photo-restore-none":     "⚠ Photos non restaurées — R2 n'est pas configuré sur ce worker", // needs-review
    "chat.photo-restore-partial":  "{done}/{total} photo(s) restaurée(s) (certaines ont échoué)", // needs-review
    "time.days-ago-one":         "il y a 1 jour", // needs-review
    "time.days-ago-many":        "il y a {n} jours", // needs-review
    "time.hours-ago-one":        "il y a 1 heure", // needs-review
    "time.hours-ago-many":       "il y a {n} heures", // needs-review
    "time.minutes-ago-one":      "il y a 1 minute", // needs-review
    "time.minutes-ago-many":     "il y a {n} minutes", // needs-review
    "time.just-now":             "à l'instant", // needs-review

    // ---- Modals — Preview ----
    "modal.preview-title": "Aperçu de la mémoire",
    "modal.btn-cancel":    "Annuler",
    "modal.btn-save":      "Enregistrer",

    // ---- Modals — Archive Review ----
    "modal.archive-title":       "Révision de l'archive",
    "modal.btn-archive-cancel":  "Annuler",
    "modal.btn-archive-confirm": "Archiver la sélection ({n})",

    // ---- Modals — Vault Review ----
    "modal.deep-title":       "Révision du coffre-fort",
    "modal.btn-deep-cancel":  "Annuler",
    "modal.btn-deep-confirm": "Déplacer vers le coffre-fort ({n})",

    // ---- Modals — Compact Review ----
    "modal.compact-title":       "Révision de la compaction",
    "modal.btn-compact-cancel":  "Annuler",
    "modal.btn-compact-confirm": "Compacter la sélection ({n})",
    "compact.tally-one":         "1 aperçu chargé · est. ¢{cost}", // needs-review
    "compact.tally-many":        "{n} aperçus chargés · est. ¢{cost}", // needs-review

    // ---- Modals — Edit ----
    "modal.edit-title":      "Modifier l'enregistrement",
    "modal.btn-edit-cancel": "Annuler",
    "modal.btn-edit-save":   "Enregistrer",
    "modal.btn-edit-delete": "Supprimer l'enregistrement",
    "modal.btn-move":        "Déplacer",

    // ---- Modals — Delete ----
    "modal.delete-title":        "Supprimer l'enregistrement",
    "modal.delete-warning":      "Cela supprime définitivement l'enregistrement de la mémoire. Impossible à annuler.", // needs-review
    "modal.delete-confirm-hint": "Tapez delete pour confirmer",
    "modal.delete-ph":           "Tapez \"delete\" pour confirmer",
    "modal.btn-delete-cancel":   "Annuler",
    "modal.btn-delete-confirm":  "Supprimer",

    // ---- Modals — Access Key Gate ----
    "modal.btn-access-cancel": "Annuler",
    "modal.btn-access-confirm":"Continuer",

    // ---- Modals — Export Zip ----
    "modal.export-zip-title":        "Exporter les fichiers texte brut",
    "modal.export-zip-confirm-hint": "Tapez unencrypted pour confirmer votre compréhension.",
    "modal.export-zip-ph":           "Tapez \"unencrypted\" pour confirmer",
    "modal.btn-export-zip-cancel":   "Annuler",
    "modal.btn-export-zip-confirm":  "Télécharger le Zip",

    // ---- Modals — Reset ----
    "modal.reset-title":        "Réinitialiser le système de mémoire",
    "modal.reset-confirm-hint": "Tapez reset pour confirmer",
    "modal.reset-ph":           "Tapez \"reset\" pour confirmer",
    "modal.reset-name-hint":    "Nouveau nom pour ce système",
    "modal.reset-name-ph":      "Prénom",
    "modal.btn-reset-cancel":   "Annuler",
    "modal.btn-reset-confirm":  "Réinitialiser la mémoire",

    // ---- Modals — Export Backup ----
    "modal.export-title":       "Exporter la sauvegarde de mémoire",
    "modal.export-ph-pw":       "Mot de passe",
    "modal.export-ph-pw2":      "Confirmer le mot de passe",
    "modal.btn-export-cancel":  "Annuler",
    "modal.btn-export-confirm": "Exporter",
    "modal.export-include-photos":      "Inclure les photos", // needs-review
    "modal.export-include-photos-hint": "Décochez pour un fichier plus petit — vos photos restent en sécurité dans R2.", // needs-review

    // ---- Modals — Import Backup ----
    "modal.import-title":       "Importer la sauvegarde de mémoire",
    "modal.import-ph-pw":       "Mot de passe de la sauvegarde",
    "modal.btn-import-cancel":  "Annuler",
    "modal.btn-import-decrypt": "Déchiffrer",
    "modal.btn-import-back":    "← Retour",
    "modal.btn-import-cancel2": "Annuler",
    "modal.btn-import-confirm": "Écraser la mémoire",

    // ---- Drop overlay ----
    "drop.label": "Déposez le fichier pour l'attacher",
    "drop.sub":   "Images · PDF · TXT",

    // ---- Toast messages ----
    "toast.fill-worker-key":          "Veuillez remplir l'URL du Worker et la clé d'accès.",
    "toast.passphrase-too-short":     "La phrase secrète doit comporter au moins 12 caractères.",
    "toast.passphrase-mismatch":      "Les phrases secrètes ne correspondent pas.",
    "toast.enter-passphrase":         "Entrez votre phrase secrète.",
    "toast.no-passphrase-set":        "Aucune phrase configurée. Utilisez la clé d'accès pour configurer.", // needs-review
    "toast.incorrect-passphrase":     "Phrase secrète incorrecte.",
    "toast.connection-failed":        "Impossible de joindre le serveur — vérifiez votre connexion.",
    "toast.worker-fetch-failed":      "Impossible de joindre le worker — vérifiez l'URL.",
    "error.offline": "Vous êtes hors ligne — votre message n'a pas été envoyé.", // needs-review
    "error.network": "Impossible de joindre votre mémoire. Vérifiez votre connexion et réessayez.", // needs-review
    "error.busy": "Claude est occupé pour le moment. Réessayez dans un instant.", // needs-review
    "error.cap": "Vous avez atteint la limite de dépenses du jour. Vous pouvez l'augmenter dans les Paramètres.", // needs-review
    "error.memory-full": "Votre mémoire est trop volumineuse pour être envoyée d'un coup. Désactivez 📦 Archive ou déplacez les anciens enregistrements vers le coffre-fort avec /deep-review.", // needs-review
    "error.reply-cut": "Cette réponse était trop longue et a été coupée. Si vous enregistriez un long texte, envoyez-le en deux ou trois parties.", // needs-review
    "error.session-ended": "Votre session a pris fin — déverrouillez pour continuer.", // needs-review
    "error.generic": "Un problème est survenu — votre message n'a pas été envoyé.", // needs-review
    "error.btn-retry": "Réessayer", // needs-review
    "error.btn-settings": "Ouvrir les Paramètres", // needs-review
    "error.btn-details": "Détails", // needs-review
    "error.short.offline": "vous êtes hors ligne", // needs-review
    "error.short.network": "impossible de joindre votre mémoire — vérifiez votre connexion", // needs-review
    "error.short.busy": "Claude est occupé — réessayez dans un instant", // needs-review
    "error.short.cap": "la limite de dépenses du jour est atteinte (Paramètres → Plafond de dépenses quotidien)", // needs-review
    "error.short.session-ended": "votre session a pris fin — déverrouillez et réessayez", // needs-review
    "error.short.generic": "un problème est survenu", // needs-review
    "toast.worker-url-saved":         "URL du Worker enregistrée.",
    "toast.url-empty":                "L'URL ne peut pas être vide.",
    "toast.url-unreachable":          "Impossible de joindre cette URL. Vérifiez l'adresse et réessayez.", // needs-review
    "toast.fingerprint-enabled":      "Déverrouillage par empreinte activé.",
    "toast.fingerprint-removed":      "Déverrouillage par empreinte supprimé.",
    "toast.fingerprint-remove-failed":"Impossible de supprimer le biométrique. Réessayez.",
    "toast.current-passphrase-required": "Entrez votre phrase secrète actuelle.",
    "toast.new-passphrase-too-short": "La nouvelle phrase secrète doit comporter au moins 12 caractères.",
    "toast.new-passphrase-mismatch":  "Les nouvelles phrases secrètes ne correspondent pas.",
    "toast.nothing-to-copy":          "Rien à copier.",
    "toast.conversation-copied":      "Conversation copiée.",
    "toast.copy-failed":              "Échec de la copie — essayez de sélectionner manuellement.",
    "toast.context-reset":            "Reparti à zéro — la mémoire reste chargée.", // needs-review
    "toast.mic-denied":               "Accès au microphone refusé.",
    "toast.transcription-failed":     "Échec de la transcription — réessayez ou saisissez votre message.", // needs-review
    "toast.max-attachments":          "Maximum {n} pièces jointes par message.",
    "toast.attach-add-instructions":  "Ajoutez des instructions pour le fichier joint avant d'envoyer.",
    "toast.archive-on":               "Classeur activé — anciens enregistrements inclus dans le chat et la recherche.", // needs-review
    "toast.archive-off":              "Classeur désactivé — mémoire active uniquement.", // needs-review
    "toast.autolock-disabled":        "Verrouillage automatique désactivé.",
    "toast.autolock-set":             "Verrouillage automatique réglé sur {label}.",
    "toast.cap-disabled":             "Plafond de dépenses quotidien désactivé.",
    "toast.cap-set":                  "Plafond de dépenses quotidien réglé à ${n}/jour.",
    "toast.cap-save-failed":          "Impossible d'enregistrer le plafond : {error}",
    "toast.model-sonnet":             "Passé en Approfondi (plus intelligent, coûte plus)", // needs-review
    "toast.model-haiku":              "Passé en Rapide (coûte moins)", // needs-review
    "toast.voice-switched":           "Voix : {name}",
    "toast.voice-input-set":          "Saisie vocale : {label}",
    "toast.photo-delete-failed":      "Impossible de supprimer la photo : {error}", // needs-review
    "cmd.desc.archive":                    "déplacer un enregistrement vers l'archive (recherche approximative)", // needs-review
    "cmd.desc.archive-review":             "l'IA suggère des candidats à archiver · ajoutez [fichier] [deep] [contexte]", // needs-review
    "cmd.desc.archive-review-ignored":     "voir et restaurer les suggestions d'archive ignorées", // needs-review
    "cmd.desc.deep":                       "déplacer un enregistrement vers le coffre-fort (niveau rarement consulté)", // needs-review
    "cmd.desc.deep-review":                "l'IA suggère des candidats au coffre-fort depuis le niveau long terme", // needs-review
    "cmd.desc.deep-review-ignored":        "voir et restaurer les suggestions de révision approfondie ignorées", // needs-review
    "cmd.desc.audit":                      "analyser la mémoire pour détecter des problèmes d'intégrité (analyse rapide, gratuite)", // needs-review
    "cmd.desc.audit-deep":                 "+ détection assistée par IA des quasi-doublons et divergences de noms (~3¢)", // needs-review
    "cmd.desc.audit-ignored":              "voir et restaurer les résultats d'audit ignorés", // needs-review
    "cmd.desc.restore":                    "restaurer un enregistrement de l'archive ou du coffre-fort vers l'actif", // needs-review
    "cmd.desc.cls":                        "effacer le chat visible ET réinitialiser le contexte de Claude (supprime l'historique de conversation)", // needs-review
    "cmd.desc.compact":                    "compacter un enregistrement — choisissez Normal/Moyen/Élevé dans l'aperçu", // needs-review
    "cmd.desc.compact-review":             "faire remonter les enregistrements verbeux dans les quatre fichiers", // needs-review
    "cmd.desc.compact-review-people":      "faire remonter les enregistrements verbeux de people.md", // needs-review
    "cmd.desc.compact-review-loops":       "faire remonter les enregistrements verbeux de loops.md", // needs-review
    "cmd.desc.compact-review-fragments":   "faire remonter les enregistrements verbeux de fragments.md", // needs-review
    "cmd.desc.compact-review-reflections": "faire remonter les enregistrements verbeux de reflections.md", // needs-review
    "cmd.desc.browse-people":              "lister tous les enregistrements de people.md triés par taille", // needs-review
    "cmd.desc.browse-loops":               "lister tous les enregistrements de loops.md triés par taille", // needs-review
    "cmd.desc.browse-fragments":           "lister tous les enregistrements de fragments.md triés par taille", // needs-review
    "cmd.desc.browse-reflections":         "lister tous les enregistrements de reflections.md triés par taille", // needs-review
    "cmd.desc.browse-archive-people":      "lister les personnes archivées triées par taille", // needs-review
    "cmd.desc.browse-archive-loops":       "lister les boucles archivées triées par taille", // needs-review
    "cmd.desc.browse-archive-fragments":   "lister les fragments archivés triés par taille", // needs-review
    "cmd.desc.browse-archive-reflections": "lister les réflexions archivées triées par taille", // needs-review
    "cmd.desc.browse-cold-people":         "lister les personnes dans le coffre-fort triées par taille", // needs-review
    "cmd.desc.browse-cold-loops":          "lister les boucles dans le coffre-fort triées par taille", // needs-review
    "cmd.desc.browse-cold-fragments":      "lister les fragments dans le coffre-fort triés par taille", // needs-review
    "cmd.desc.browse-cold-reflections":    "lister les réflexions dans le coffre-fort triées par taille", // needs-review
    "cmd.desc.costs":                      "afficher l'estimation du coût de l'API Claude aujourd'hui et cette semaine", // needs-review
    "cmd.desc.delete":                     "supprimer définitivement un enregistrement (nécessite de saisir delete)", // needs-review
    "cmd.desc.diagnostics":                "santé du système : tailles mémoire, journal des coûts, quota vocal, erreurs", // needs-review
    "cmd.desc.security":                   "afficher l'historique de connexion récent (lieu, appareil, méthode)", // needs-review
    "cmd.desc.edit":                       "modifier un enregistrement directement (recherche approximative)", // needs-review
    "cmd.desc.export":                     "télécharger une sauvegarde chiffrée de tous les fichiers mémoire", // needs-review
    "cmd.desc.export-plain":               "télécharger un zip en texte clair de tous les fichiers mémoire (non chiffré)", // needs-review
    "cmd.desc.help":                       "afficher les commandes disponibles", // needs-review
    "cmd.desc.import":                     "restaurer les fichiers mémoire depuis une sauvegarde chiffrée ou un zip en texte clair", // needs-review
    "cmd.desc.journal":                    "peaufiner et enregistrer une entrée de journal dans reflections.md", // needs-review
    "cmd.desc.journal-flush":              "déplacer les entrées de journal de plus de 60 jours vers l'archive (ajoutez un nombre pour modifier)", // needs-review
    "cmd.desc.memory-game":                "démarrer un quiz de mémorisation des personnes", // needs-review
    "cmd.desc.mnemonic":                   "[nom] pour générer · [nom : votre texte] pour enregistrer le vôtre", // needs-review
    "cmd.desc.l":                          "verrouiller l'application immédiatement", // needs-review
    "cmd.desc.r":                          "supprimer l'historique de conversation (défilement du chat conservé · fichiers mémoire restent chargés)", // needs-review
    "cmd.desc.recall":                     "parcourir les titres du coffre-fort · ¢ avec un terme de recherche", // needs-review
    "cmd.desc.references":                 "trouver tous les enregistrements mentionnant un nom ou un sujet", // needs-review
    "cmd.desc.import-contacts":             "importer des contacts depuis un fichier .vcf (vCard) ou .csv — crée des enregistrements dans people.md", // needs-review
    "cmd.desc.reset":                      "réinitialiser tous les fichiers mémoire à des modèles vierges (nécessite la Clé d'Accès)", // needs-review
    "cmd.desc.transfer":                   "envoyer cette conversation vers votre autre appareil (à récupérer dans les 12 heures)", // needs-review
    "transfer.sent":                       "📲 Envoyée. Ouvrez WhosWhoZoo sur votre autre appareil pour la récupérer (conservée 12 heures).", // needs-review
    "transfer.nothing":                    "Rien à transférer pour l'instant — cette conversation est vide.", // needs-review
    "transfer.too-large":                  "Cette conversation est trop longue pour être transférée. Réessayez après être reparti à zéro (/r).", // needs-review
    "transfer.failed":                     "Impossible d'envoyer la conversation — vérifiez votre connexion et réessayez.", // needs-review
    "transfer.photo-note":                 "📷 Photo jointe sur l'autre appareil", // needs-review
    "transfer.card":                       "📲 Conversation de votre {device} · {age}", // needs-review
    "transfer.from.computer":              "ordinateur", // needs-review
    "transfer.from.phone":                 "téléphone", // needs-review
    "transfer.from.tablet":                "tablette", // needs-review
    "transfer.open":                       "Ouvrir", // needs-review
    "transfer.not-now":                    "Pas maintenant", // needs-review
    "transfer.continued":                  "Conversation reprise depuis votre {device} · envoyée {age}", // needs-review
    "transfer.gone":                       "Cette conversation n'est plus en attente — elle a été ouverte ailleurs ou a expiré.", // needs-review
    "transfer.open-failed":                "Impossible d'ouvrir la conversation — vérifiez votre connexion et touchez Ouvrir à nouveau.", // needs-review
    "transfer.age.now":                    "à l'instant", // needs-review
    "transfer.age.min":                    "il y a {n} min", // needs-review
    "transfer.age.h":                      "il y a {n} h", // needs-review
    "tooltip.apikey-save":     "Écriture seule — une fois enregistrée, la valeur ne peut pas être relue", // needs-review
    "tooltip.apikey-clear":    "Supprime votre clé enregistrée et revient à la clé définie lors de l'installation", // needs-review
    "tooltip.deep-badge":      "Coffre-fort — appuyez pour parcourir", // needs-review
    "tooltip.cls-btn":         "Appuyer : effacer le chat (/cls) · Maintenir : repartir à zéro (/r)", // needs-review
    "tooltip.copy-chat":       "Copier la conversation", // needs-review
    "tooltip.model-btn":       "Appuyez pour changer de modèle", // needs-review
    "tooltip.archive-btn":     "Appuyez pour inclure les fichiers d'archive dans le chat et la recherche", // needs-review
    "archive.label.off":       "📦 Archive : OFF", // needs-review
    "archive.label.on":        "📦 Archive : ON", // needs-review
    "archive.tip.off":         "Archive DÉSACTIVÉE — mémoire active uniquement. Appuyez pour inclure les anciens enregistrements.", // needs-review
    "archive.tip.on":          "Archive ACTIVÉE — anciens enregistrements inclus. Chaque message coûte un peu plus. Appuyez pour désactiver.", // needs-review
    "header.context-reset":    "↺ Repartir à zéro", // needs-review
    "tooltip.vault-clear":     "Retirer l'enregistrement du coffre-fort du contexte", // needs-review
    "tooltip.attach-btn":      "Joindre un fichier", // needs-review
    "tooltip.conv-btn":        "Mode conversation", // needs-review
    "tooltip.conv-reset-ctx":  "Commencer une conversation neuve — votre mémoire reste chargée", // needs-review
    "tooltip.conv-voice":      "Appuyez pour changer de voix", // needs-review
    "tooltip.conv-archive":    "Appuyez pour inclure les fichiers d'archive dans le chat", // needs-review
    "tooltip.conv-transfer":   "Envoyer cette conversation vers votre autre appareil", // needs-review
    "tooltip.conv-mute":       "Couper le microphone", // needs-review
    "tooltip.find-prev":       "Occurrence précédente", // needs-review
    "tooltip.find-next":       "Occurrence suivante", // needs-review
    "tooltip.photo-prev":      "Photo précédente", // needs-review
    "tooltip.photo-next":      "Photo suivante", // needs-review
    "tooltip.conv-discard":    "Ignorer le dernier fragment", // needs-review
    "tooltip.conv-finish":     "Terminer le journal", // needs-review
    "conv.discard":            "↺ Ignorer", // needs-review
    "conv.finish":             "✓ Terminer", // needs-review
    "conv.exit":               "✕ Quitter", // needs-review
    "conv.recording-journal":  "Journal en cours", // needs-review
    "conv.keep-going":         "Continuer", // needs-review
    "conv.exit-anyway":        "Quitter quand même", // needs-review
    "conv.label.idle":         "Appuyer pour parler · Maintenir pour journal", // needs-review
    "conv.label.listening":    "Écoute en cours...", // needs-review
    "conv.label.starting":     "Démarrage...", // needs-review
    "conv.label.recording":    "Enregistrement...", // needs-review
    "conv.label.thinking":     "Réflexion...", // needs-review
    "conv.label.speaking":     "Appuyer sur l'orbe pour interrompre", // needs-review
    "conv.label.hold-to-record":  "Maintenir l'orbe · Appuyer sur Terminer quand c'est fait", // needs-review
    "conv.label.chunks-ready":    "Maintenir pour plus · Toucher un fragment · Retoucher pour modifier", // needs-review
    "conv.label.paused":          "Appuyer sur l'orbe pour parler  •  Maintenir pour journal", // needs-review
    "conv.label.muted":           "Muet  •  ↺ pour ignorer", // needs-review
    "conv.label.muted-listening":  "Micro coupé — touchez 🎤 pour écouter", // needs-review
    "conv.transcript.muted-not-sent": "Micro coupé — non envoyé", // needs-review
    "conv.tap-to-hear":           "🔊 Touchez pour écouter la réponse", // needs-review
    "conv.label.captured":        "Appuyer sur l'orbe pour envoyer  •  ↺ ignorer", // needs-review
    "conv.label.discarded":       "Ignoré", // needs-review
    "conv.exit-msg-default":      "Quitter le journal ? Votre dictée sera perdue.", // needs-review
    "conv.exit-msg-one":          "Quitter le journal ? Votre 1 fragment enregistré sera perdu.", // needs-review
    "conv.exit-msg-many":         "Quitter le journal ? Vos {n} fragments enregistrés seront perdus.", // needs-review
    "conv.chunks-resume-one":     "1 fragment · Maintenir pour plus", // needs-review
    "conv.chunks-resume-many":    "{n} fragments · Maintenir pour plus", // needs-review
    "tooltip.modal-close":     "Fermer", // needs-review
    "tooltip.voice-unsupported":"Voix non prise en charge par ce navigateur", // needs-review
    "tooltip.sort-name":       "Trier par nom", // needs-review
    "tooltip.sort-size":       "Trier par taille", // needs-review
    "tooltip.cache-hit":       "Votre mémoire était déjà chargée, cette réponse a donc coûté environ 90 % de moins", // needs-review
    "tooltip.cache-miss":      "Première réponse de cette session — votre mémoire a été chargée, les suivantes coûteront beaucoup moins", // needs-review
    "tooltip.dismiss":         "Ignorer", // needs-review
    "update.ready":            "Une nouvelle version est prête. L'actualisation démarre une nouvelle discussion ; vos notes sont en sécurité.", // needs-review
    "update.btn":              "Actualiser", // needs-review
    "update.attached":         "Envoyez ou retirez d'abord la pièce jointe.", // needs-review
    "install.banner":          "Ajoutez WhosWhoZoo à votre écran d'accueil pour y accéder plus vite.", // needs-review
    "install.btn":             "Installer", // needs-review
    "install.ios-steps":       "Pour installer : touchez Partager, puis « Sur l'écran d'accueil ».", // needs-review
    "tooltip.audit-ignore":    "N'apparaîtra plus dans les futurs audits.", // needs-review
    "tooltip.skip-suggest":    "Ne plus jamais suggérer", // needs-review
    "tooltip.delete-chunk":    "Supprimer ce fragment", // needs-review
    "tooltip.remove":          "Supprimer", // needs-review
    "tooltip.photo-delete":    "Supprimer la photo", // needs-review
    "tooltip.photo-chip":      "Voir les photos de {name}", // needs-review
    "tooltip.show-passphrase": "Afficher la phrase secrète", // needs-review
    "tooltip.stop-btn":        "Arrêter la génération", // needs-review
    "tooltip.send":            "Envoyer", // needs-review
    "tooltip.model-sonnet":    "Approfondi — réponses plus intelligentes et soignées (Claude Sonnet). Environ 5× plus cher par message. Appuyez pour Rapide.", // needs-review
    "tooltip.model-haiku":       "Rapide — rapide et peu coûteux (Claude Haiku). Idéal pour les questions du quotidien. Appuyez pour Approfondi sur les plus difficiles.", // needs-review
    "tooltip.badge-memory-only": "plein à {pct} — votre mémoire occupe {pct} de ce que Claude peut lire en un message", // needs-review
    "tooltip.badge-breakdown":   "plein à {pct} — de ce que Claude peut lire en un message : {parts}", // needs-review
    "tooltip.badge-part-memory": "mémoire {n} %", // needs-review
    "tooltip.badge-part-vault":  "enregistrement du coffre-fort {n} %", // needs-review
    "tooltip.badge-part-history":"cette discussion {n} %", // needs-review
    "tooltip.conv-ctx-suffix":   " — appuyez sur ↺ Repartir à zéro si les réponses semblent lentes ou incomplètes", // needs-review

    // ---- Daily brief (open loops at session start) ----
    "brief.header":              "📋 Boucles ouvertes — {summary}", // needs-review
    "brief.part-overdue":        "{n} en retard", // needs-review
    "brief.part-due-today":      "{n} pour aujourd'hui", // needs-review
    "brief.part-due-week":       "{n} pour cette semaine", // needs-review
    "brief.part-open-tasks":     "{n} avec tâches ouvertes", // needs-review
    "brief.part-new":            "{n} ouverte", // needs-review
    "brief.badge-overdue":       "⚠ en retard ({date})", // needs-review
    "brief.badge-due-today":     "• pour aujourd'hui", // needs-review
    "brief.badge-due-date":      "• pour le {date}", // needs-review
    "brief.badge-open-tasks":    "• tâches ouvertes", // needs-review
    "brief.badge-new":           "• ouverte", // needs-review
    "brief.toast-load-failed":   "Impossible de charger la boucle", // needs-review
    "brief.toast-open-failed":   "Impossible d'ouvrir la boucle", // needs-review
    "brief.hint":                "Appuyer pour ouvrir · ou dire \"ferme ma tâche [nom]\"", // needs-review
    "since.title":               "Depuis la dernière fois", // needs-review
    "since.view":                "Voir", // needs-review
    "since.history":             "Historique", // needs-review
    "since.hide":                "Masquer", // needs-review
    "since.tidy":                "Faire du tri", // needs-review
    "since.more":                "En savoir plus", // needs-review
    "everyday.journal-restore-one": "Une session de journal d'il y a {n} minute a été interrompue. La restaurer ?", // needs-review
    "everyday.journal-restore-many": "Une session de journal d'il y a {n} minutes a été interrompue. La restaurer ?", // needs-review
    "everyday.journal-restore-btn": "Restaurer la session", // needs-review
    "everyday.journal-discard-btn": "Abandonner", // needs-review
    "everyday.journal-restored": "Session de journal restaurée — ouvrez le mode conversation pour continuer.", // needs-review
    "everyday.lock-write-cancelled": "Le verrouillage pour inactivité a annulé une mise à jour de mémoire en attente. Redemandez-la après le déverrouillage.", // needs-review
    "everyday.signout-confirm": "Se déconnecter de WhosWhoZoo ?", // needs-review
    "everyday.cp-updating": "Mise à jour…", // needs-review
    "everyday.bio-offer": "Activez le déverrouillage par empreinte pour vous connecter la prochaine fois sans taper votre phrase secrète.", // needs-review
    "everyday.bio-enable": "Activer l'empreinte", // needs-review
    "everyday.bio-skip": "Pas maintenant", // needs-review
    "everyday.loading-starting": "Démarrage...", // needs-review
    "everyday.loading": "Chargement...", // needs-review
    "everyday.loading-ready": "Prêt.", // needs-review
    "everyday.loading-expired": "Session expirée. Touchez pour vous reconnecter.", // needs-review
    "everyday.loading-failed": "Impossible de charger les souvenirs : {error}. Touchez pour réessayer.", // needs-review
    "everyday.history-recent": "Récents", // needs-review
    "everyday.conflict-reload": "Recharger l'enregistrement", // needs-review
    "everyday.conflict-dismiss": "Ignorer", // needs-review
    "everyday.context-reset-btn": "Réinitialiser (/r)", // needs-review
    "everyday.context-warning": "{n} échanges · repartir à zéro rendrait les réponses moins chères et plus rapides.", // needs-review
    "everyday.divider-label": "✓ Reparti à zéro", // needs-review
    "everyday.divider-text": "Claude ne voit que les messages sous ce point.", // needs-review
    "everyday.welcome-title": "Qui vit dans votre zoo ?", // needs-review
    "everyday.welcome-sub": "Parlez-moi des personnes de votre vie — puis posez-moi n'importe quelle question à leur sujet.", // needs-review
    "everyday.welcome-starter-1": "Je viens de rencontrer [Nom] à [lieu], cette personne travaille chez [entreprise]", // needs-review
    "everyday.welcome-starter-2": "Ajoutez un fragment : [quelque chose de rapide à retenir]", // needs-review
    "everyday.welcome-starter-3": "Qu'est-ce que je sais sur [Nom] ?", // needs-review
    "everyday.preview-new": "NOUVEL ENREGISTREMENT → {file}", // needs-review
    "everyday.preview-add": "AJOUTER À → {file} › {section}", // needs-review
    "everyday.preview-reopen": "ROUVRIR LA BOUCLE → {file}", // needs-review
    "everyday.preview-update": "MISE À JOUR → {file} › {section}", // needs-review
    "everyday.preview-photo": "AJOUTER UNE PHOTO → {name}", // needs-review
    "everyday.preview-count": "{i} sur {n}", // needs-review
    "everyday.preview-photo-unavailable": "Aperçu de la photo indisponible.", // needs-review
    "everyday.view-record": "Voir l'enregistrement →", // needs-review
    "everyday.open-record-failed": "Impossible d'ouvrir l'enregistrement.", // needs-review
    "everyday.unknown-write-action": "⚠ Action d'écriture non reconnue « {action} » — rien n'a été enregistré. Redemandez.", // needs-review
    "everyday.open-loop": "Ouvrir la boucle existante →", // needs-review
    "everyday.load-failed": "Impossible de charger le contenu.", // needs-review
    "everyday.deleted": "Supprimé : « {section} » de {file}.", // needs-review
    "everyday.delete-failed": "Échec de la suppression : {error}", // needs-review
    "everyday.photo-r2-failed": "La référence à la photo a été retirée, mais l'image enregistrée n'a pas pu être supprimée ({error}). Lancez /audit deep pour nettoyer.", // needs-review
    "everyday.photo-not-image": "Veuillez choisir un fichier image.", // needs-review
    "everyday.photo-heic": "Les photos HEIC ne sont pas prises en charge — reprenez-la en JPEG ou convertissez-la d'abord.", // needs-review
    "everyday.photo-too-large": "Photo trop volumineuse — 10 Mo maximum.", // needs-review
    "everyday.photo-ref-failed": "Impossible d'enregistrer la référence à la photo : {error}", // needs-review
    "everyday.photo-attach-failed": "Échec de l'ajout de la photo : {error}", // needs-review
    "everyday.saving": "Enregistrement...", // needs-review
    "everyday.reload-failed": "Échec du rechargement.", // needs-review
    "everyday.reload-failed-detail": "Échec du rechargement : {error}", // needs-review
    "everyday.saved": "« {title} » enregistré.", // needs-review
    "everyday.still-there": "Toujours là ? Je vérifie...", // needs-review
    "everyday.transcribing": "Transcription…", // needs-review
    "everyday.saving-journal": "Enregistrement du journal...", // needs-review
    "everyday.exporting": "Exportation…", // needs-review
    "everyday.export-done": "Sauvegarde exportée : {file}\n⚠ Conservez votre mot de passe en lieu sûr — s'il est perdu, il est impossible de le récupérer.", // needs-review
    "everyday.verifying": "Vérification…", // needs-review
    "everyday.verify-failed": "Échec de la vérification : {error}", // needs-review
    "everyday.decrypting": "Déchiffrement…", // needs-review
    "everyday.zip-building": "Création du zip…", // needs-review
    "everyday.zip-done": "Exporté : {file}\nContient 12 fichiers .md en texte brut non chiffré — conservez ce fichier en lieu sûr.", // needs-review
    "everyday.zip-failed": "Échec de l'exportation : {error}", // needs-review
    "everyday.importing": "Importation…", // needs-review
    "everyday.import-done": "Importation terminée — {n} fichiers restaurés{photos}.\nRechargement de vos souvenirs…", // needs-review
    "everyday.resetting": "Réinitialisation…", // needs-review
    "everyday.reset-done": "Mémoire réinitialisée. Rechargement…", // needs-review
    "everyday.hide-passphrase": "Masquer la phrase secrète", // needs-review
    "everyday.polish-failed": "Impossible de peaufiner l'entrée : {error}", // needs-review
    "everyday.journal-not-saved": "L'entrée de journal n'a pas été enregistrée — Claude n'a pas proposé d'enregistrement. Essayez /journal pour commencer une nouvelle entrée, ou écrivez plus de détails dans le chat et demandez-lui de l'enregistrer.", // needs-review
    "everyday.hint-archive": "📦 Chercher dans l'archive ?", // needs-review
    "everyday.hint-cold": "🔐 Chercher dans le coffre-fort ?", // needs-review
    "everyday.write-cut-off": "⚠ Une mise à jour de mémoire a été proposée, mais la réponse a été coupée avant de pouvoir être lue. Rien n'a été enregistré. Redemandez.", // needs-review
    "everyday.write-parse-skipped": "⚠ {n} mise(s) à jour proposée(s) sur {total} n'ont pas pu être lues et ont été ignorées.", // needs-review
    "everyday.settings-advanced": "Avancé", // needs-review
    "everyday.settings-api-keys": "Clés API", // needs-review
    "everyday.opt-1min": "1 min", // needs-review
    "everyday.opt-5min": "5 min", // needs-review
    "everyday.opt-15min": "15 min", // needs-review
    "everyday.opt-30min": "30 min", // needs-review
    "everyday.opt-1hour": "1 heure", // needs-review
    "everyday.opt-cap-1": "1 $/jour", // needs-review
    "everyday.opt-cap-2": "2 $/jour", // needs-review
    "everyday.opt-cap-5": "5 $/jour", // needs-review
    "everyday.opt-cap-10": "10 $/jour", // needs-review
    "everyday.md-reference": "Aide-mémoire Markdown →", // needs-review
    "everyday.close-loop": "✓ Fermer la boucle", // needs-review
    "everyday.reopen": "↩ Rouvrir", // needs-review
    "everyday.closing": "Fermeture…", // needs-review
    "everyday.reopening": "Réouverture…", // needs-review
    "everyday.delete-type-html": "Tapez <strong>delete</strong> pour confirmer", // needs-review
    "everyday.delete-title-ph": "Tapez \"{section}\" pour confirmer", // needs-review
    "everyday.delete-type-title-html": "Tapez <strong>{section}</strong> pour confirmer", // needs-review
    "everyday.zip-desc-html": "Télécharge les 12 fichiers de mémoire sous forme de fichiers <strong>.md</strong> séparés dans un <strong>.zip</strong>. Ce sont des fichiers texte, lisibles dans n'importe quel éditeur.", // needs-review
    "everyday.zip-warning-html": "⚠ Ce fichier <strong>n'est pas chiffré</strong>. Toute personne qui y accède peut lire l'intégralité de votre mémoire. Ne le conservez pas dans un endroit non sécurisé.", // needs-review
    "everyday.zip-type-html": "Tapez <strong>unencrypted</strong> pour confirmer que vous avez compris.", // needs-review
    "everyday.include-photos": "Inclure les photos", // needs-review
    "everyday.reset-warning-html": "⚠ Cela efface définitivement les 12 fichiers de mémoire et les remplace par des modèles vierges. <strong>C'est irréversible.</strong> Exportez d'abord une sauvegarde si vous voulez conserver quelque chose.", // needs-review
    "everyday.reset-access-key-html": "Clé d'Accès <span class=\"settings-label-hint\">(fournie à l'installation)</span>", // needs-review
    "everyday.reset-access-ph": "Collez votre Clé d'Accès", // needs-review
    "everyday.reset-type-html": "Tapez <strong>reset</strong> pour confirmer", // needs-review
    "everyday.reset-name-html": "Nouveau nom pour ce système <span class=\"settings-label-hint\">(facultatif — laissez vide pour garder le nom actuel)</span>", // needs-review
    "everyday.export-desc-html": "Les 12 fichiers de mémoire seront chiffrés et téléchargés dans un fichier <strong>.whoszoo</strong>. Conservez votre mot de passe en lieu sûr — s'il est perdu, il est impossible de le récupérer.", // needs-review
    "everyday.export-photos-hint": "Décochez pour un fichier plus léger — vos photos restent en sécurité dans votre appli.", // needs-review
    "everyday.import-warning": "⚠ Cela remplacera définitivement vos fichiers de mémoire actuels. Impossible d'annuler.", // needs-review
    "everyday.import-type-html": "Tapez <strong>overwrite</strong> pour confirmer", // needs-review
    "everyday.import-confirm-ph": "Tapez \"overwrite\" pour confirmer", // needs-review
    "everyday.delete-warn-archive": "⚠ Enregistrement archivé — impossible de le restaurer s'il est supprimé", // needs-review
    "everyday.delete-warn-cold": "⚠ Enregistrement du coffre-fort — impossible de le restaurer s'il est supprimé", // needs-review
    "everyday.loop-closed": "Boucle fermée ✓", // needs-review
    "everyday.loop-reopened": "Boucle rouverte", // needs-review
    "tidy.archive-ignored-title": "Ignorés de l'archive", // needs-review
    "tidy.deep-ignored-title": "Ignorés du coffre-fort", // needs-review
    "tidy.audit-ignored-title": "Ignorés de l'audit", // needs-review
    "tidy.archive-ignored-empty": "Rien d'écarté pour l'instant. Utilisez /archive-review et touchez Passer sur une suggestion pour l'ajouter ici.", // needs-review
    "tidy.deep-ignored-empty": "Rien d'écarté pour l'instant. Utilisez /deep-review et touchez Passer sur une suggestion pour l'ajouter ici.", // needs-review
    "tidy.audit-ignored-empty": "Rien d'écarté pour l'instant. Utilisez /audit, puis touchez Ignorer sur un résultat pour l'ajouter ici.", // needs-review
    "tidy.ignored-count-one": "{title} (1 entrée)", // needs-review
    "tidy.ignored-count-many": "{title} ({n} entrées)", // needs-review
    "tidy.auto-pruned": " · {n} entrées orphelines nettoyées automatiquement", // needs-review
    "tidy.ignored-load-failed": "Impossible de charger la liste des éléments ignorés : {error}", // needs-review
    "tidy.unignore": "Ne plus ignorer", // needs-review
    "tidy.removed": "Retiré", // needs-review
    "tidy.unignore-failed": "Impossible de retirer de la liste des éléments ignorés : {error}", // needs-review
    "tidy.prune-ghosts": "Nettoyer les orphelins", // needs-review
    "tidy.pruned-kept": "{n} entrées orphelines nettoyées · il en reste {kept}.", // needs-review
    "tidy.pruned": "{n} entrées orphelines nettoyées.", // needs-review
    "tidy.prune-failed": "Échec du nettoyage : {error}", // needs-review
    "tidy.analyzing": "Analyse de {label}...", // needs-review
    "tidy.analyzing-cold": "Analyse de {label} pour trouver des enregistrements à passer au coffre-fort...", // needs-review
    "tidy.label-all-files": "tous les fichiers de mémoire", // needs-review
    "tidy.label-all-archive": "tous les fichiers d'archive", // needs-review
    "tidy.label-deep": "approfondi", // needs-review
    "tidy.no-archive-candidates": "Aucun enregistrement à archiver.", // needs-review
    "tidy.review-running": "Cette analyse est encore en cours. Les résultats apparaîtront ici une fois terminée.", // needs-review
    "tidy.no-cold-candidates": "Aucun enregistrement à passer au coffre-fort.", // needs-review
    "tidy.archive-review-failed": "La révision de l'archive a échoué : {error}", // needs-review
    "tidy.deep-review-failed": "La révision du coffre-fort a échoué : {error}", // needs-review
    "tidy.candidates-found-one": "1 suggestion trouvée — faites défiler pour tout revoir avant de choisir", // needs-review
    "tidy.candidates-found-many": "{n} suggestions trouvées — faites défiler pour tout revoir avant de choisir", // needs-review
    "tidy.candidates-left-one": "1 suggestion — faites défiler pour tout revoir avant de choisir", // needs-review
    "tidy.candidates-left-many": "{n} suggestions — faites défiler pour tout revoir avant de choisir", // needs-review
    "tidy.select-all": "{file} — tout sélectionner ({n})", // needs-review
    "tidy.view": "Voir", // needs-review
    "tidy.hide": "Masquer", // needs-review
    "tidy.skip": "Passer", // needs-review
    "tidy.loading": "Chargement...", // needs-review
    "tidy.archiving-one": "Archivage d'1 élément...", // needs-review
    "tidy.archiving-many": "Archivage de {n} éléments...", // needs-review
    "tidy.archived-list": "Archivés : {list}", // needs-review
    "tidy.failed-list": "⚠ Échecs : {list}", // needs-review
    "tidy.archive-failed": "Échec de l'archivage : {error}", // needs-review
    "tidy.moving-cold-one": "Déplacement d'1 élément vers le coffre-fort...", // needs-review
    "tidy.moving-cold-many": "Déplacement de {n} éléments vers le coffre-fort...", // needs-review
    "tidy.moved-cold-list": "Déplacés vers le coffre-fort : {list}.", // needs-review
    "tidy.cold-tutorial-one": " Utilisez /recall pour le retrouver ou /restore pour le récupérer. Le badge 🔐 en haut indique combien d'enregistrements sont au coffre-fort et les affiche tous quand vous le touchez.", // needs-review
    "tidy.cold-tutorial-many": " Utilisez /recall pour les retrouver ou /restore pour en récupérer un. Le badge 🔐 en haut indique combien d'enregistrements sont au coffre-fort et les affiche tous quand vous le touchez.", // needs-review
    "tidy.cold-move-hiccup": "⚠ {names} n'a pas été déplacé — rien n'a été modifié ni perdu. C'est un raté temporaire du stockage (Cloudflare KV met parfois du temps à confirmer une écriture). Relancez /deep et sélectionnez-le : cela fonctionnera.", // needs-review
    "tidy.error-detail": " Détail de l'erreur : {detail}", // needs-review
    "tidy.cold-move-failed": "Échec du déplacement vers le coffre-fort : {error}", // needs-review
    "tidy.searching": "Recherche de « {query} »...", // needs-review
    "tidy.searching-incl-archive": "Recherche de « {query} » (archive comprise)...", // needs-review
    "tidy.searching-archived": "Recherche de « {query} » dans l'archive et le coffre-fort...", // needs-review
    "tidy.searching-all-tiers": "Recherche de « {query} » dans tous les niveaux...", // needs-review
    "tidy.no-archived-match": "Aucun titre archivé ne correspond à « {query} ». Essayez /references {query} pour chercher dans le contenu.", // needs-review
    "tidy.no-heading": "Aucun titre d'enregistrement ne correspond à « {query} ». Essayez /references {query} pour chercher dans le contenu.", // needs-review
    "tidy.no-heading-archive": "Aucun titre d'enregistrement ne correspond à « {query} ». Pour chercher dans le contenu, essayez /references {query} · pour une révision par critère, essayez /archive-review fragments deep {query}", // needs-review
    "tidy.no-heading-content": "Aucun titre d'enregistrement ne correspond à « {query} ». Essayez /references {query} pour chercher dans le contenu des enregistrements.{hint}", // needs-review
    "tidy.archive-hint": " · activez 📦 Archive pour inclure les anciens enregistrements, ou utilisez /recall pour chercher dans le coffre-fort", // needs-review
    "tidy.fallback-note": " (aucun titre ne correspond — résultats trouvés dans le contenu)", // needs-review
    "tidy.found-restore-one": "1 résultat pour « {query} ». Touchez-le pour le remettre en mémoire active :", // needs-review
    "tidy.found-restore-many": "{n} résultats pour « {query} ». Touchez-en un pour le remettre en mémoire active :", // needs-review
    "tidy.found-archive-one": "1 résultat pour « {query} »{note}. Touchez-le pour l'archiver :", // needs-review
    "tidy.found-archive-many": "{n} résultats pour « {query} »{note}. Touchez-en un pour l'archiver :", // needs-review
    "tidy.found-cold-one": "1 résultat pour « {query} ». Touchez-le pour le déplacer vers le coffre-fort :", // needs-review
    "tidy.found-cold-many": "{n} résultats pour « {query} ». Touchez-en un pour le déplacer vers le coffre-fort :", // needs-review
    "tidy.found-compact": "{n} résultats pour « {query} »{note}. Touchez-en un pour le compacter :", // needs-review
    "tidy.found-edit": "{n} résultats pour « {query} »{note}. Touchez-en un pour le modifier :", // needs-review
    "tidy.found-delete": "{n} résultats pour « {query} »{note}. Touchez-en un pour le supprimer :", // needs-review
    "tidy.tier-active": "ACTIF", // needs-review
    "tidy.tier-archive": "ARCHIVE", // needs-review
    "tidy.tier-cold": "COFFRE-FORT", // needs-review
    "tidy.tier-cold-storage": "COFFRE-FORT", // needs-review
    "tidy.restore-to-file": "Restaurer dans {file} ?", // needs-review
    "tidy.restore": "Restaurer", // needs-review
    "tidy.from-cold": "le coffre-fort", // needs-review
    "tidy.from-archive": "l'archive", // needs-review
    "tidy.restored-from": "« {section} » a été restauré depuis {from} → {to}. Il est de nouveau en mémoire active et sera inclus dans toutes les discussions.", // needs-review
    "tidy.restore-failed": "Échec de la restauration : {error}", // needs-review
    "tidy.unknown-error": "erreur inconnue", // needs-review
    "tidy.search-failed": "La recherche a échoué : {error}", // needs-review
    "tidy.move-to-file": "Déplacer vers {file} ?", // needs-review
    "tidy.archive-btn": "Archiver", // needs-review
    "tidy.archived-from": "« {section} » a été archivé depuis {file}.", // needs-review
    "tidy.move-to-cold-q": "Déplacer vers le coffre-fort ?", // needs-review
    "tidy.move-to-cold-btn": "Déplacer vers le coffre-fort", // needs-review
    "tidy.moved-to-cold": "« {section} » a été déplacé vers le coffre-fort.{tutorial}", // needs-review
    "tidy.move-failed": "Échec du déplacement : {error}", // needs-review
    "tidy.searching-refs": "Recherche des mentions de « {query} » dans tous les enregistrements...", // needs-review
    "tidy.searching-refs-archive": "Recherche des mentions de « {query} » dans tous les enregistrements (archive comprise)...", // needs-review
    "tidy.no-mentions": "Aucun enregistrement ne mentionne « {query} ».{hint}", // needs-review
    "tidy.found-mentions-one": "1 enregistrement mentionne « {query} » :", // needs-review
    "tidy.found-mentions-many": "{n} enregistrements mentionnent « {query} » :", // needs-review
    "tidy.browsing": "Parcours de {tier} › {file}…", // needs-review
    "tidy.browse-empty": "{tier} › {file} est vide.", // needs-review
    "tidy.browse-count-one": "{tier} › {file} — 1 enregistrement", // needs-review
    "tidy.browse-count-many": "{tier} › {file} — {n} enregistrements", // needs-review
    "tidy.browse-failed": "Échec du parcours : {error}", // needs-review
    "tidy.could-not-load-record": "Impossible de charger l'enregistrement.", // needs-review
    "tidy.load-failed": "Échec du chargement : {error}", // needs-review
    "tidy.restore-q": "Restaurer « {section} » dans {file} ?", // needs-review
    "tidy.to-active": "→ Active", // needs-review
    "tidy.to-archive": "→ Archive", // needs-review
    "tidy.to-cold": "→ Coffre-fort", // needs-review
    "tidy.restored-to-active-arrow": "« {section} » restauré → mémoire active.", // needs-review
    "tidy.restored-to-archive-arrow": "« {section} » restauré → archive.", // needs-review
    "tidy.col-name": "Nom", // needs-review
    "tidy.col-size": "Taille", // needs-review
    "tidy.browse-usage": "Utilisation : /browse [archive|cold] <people|loops|fragments|reflections>\n\nExemples : /browse people · /browse archive loops · /browse cold fragments\n\nAstuce : tapez /browse et utilisez les flèches ↑/↓ pour choisir dans la liste.", // needs-review
    "tidy.could-not-load-content": "(Impossible de charger le contenu de l'enregistrement.)", // needs-review
    "tidy.delete": "Supprimer", // needs-review
    "tidy.restore-to-active-opt": "Restaurer en mémoire active", // needs-review
    "tidy.restore-to-archive-opt": "Restaurer dans l'archive", // needs-review
    "tidy.use-in-chat": "Utiliser dans la discussion", // needs-review
    "tidy.restore-missing": "Échec de la restauration : fichier ({file}) ou section ({section}) manquant", // needs-review
    "tidy.dest-active": "la mémoire active", // needs-review
    "tidy.dest-archive": "l'archive", // needs-review
    "tidy.restored-to": "« {section} » a été restauré dans {dest}.", // needs-review
    "tidy.save-empty": "Échec de l'enregistrement : l'enregistrement ne peut pas être vide.", // needs-review
    "tidy.saved-short": "Enregistré", // needs-review
    "tidy.save-failed": "Échec de l'enregistrement : {error}", // needs-review
    "tidy.loaded-from-cold": "🔐 « {section} » a été chargé depuis le coffre-fort — il reste dans la discussion jusqu'à ce que vous touchiez effacer.", // needs-review
    "tidy.cold-file-label": "[coffre-fort]", // needs-review
    "tidy.loading-cold": "Chargement du coffre-fort...", // needs-review
    "tidy.cold-empty": "Le coffre-fort est vide. Utilisez /deep ou /deep-review pour y déplacer des enregistrements.", // needs-review
    "tidy.cold-total-one": "Coffre-fort — 1 enregistrement", // needs-review
    "tidy.cold-total-many": "Coffre-fort — {n} enregistrements", // needs-review
    "tidy.group-people": "Personnes", // needs-review
    "tidy.group-loops": "Boucles", // needs-review
    "tidy.group-reflections": "Réflexions", // needs-review
    "tidy.group-fragments": "Fragments", // needs-review
    "tidy.group-count-one": "{label} — 1 enregistrement", // needs-review
    "tidy.group-count-many": "{label} — {n} enregistrements", // needs-review
    "tidy.recall-tip": "Astuce : tapez /recall [nom] pour chercher par contenu dans le coffre-fort", // needs-review
    "tidy.cold-browse-failed": "Impossible de parcourir le coffre-fort : {error}", // needs-review
    "tidy.searching-cold": "Recherche de « {query} » dans le coffre-fort...", // needs-review
    "tidy.no-cold-match": "Aucun enregistrement du coffre-fort ne correspond à « {query} ». Essayez /references {query} pour chercher dans la mémoire active et l'archive.", // needs-review
    "tidy.found-cold-records-one": "1 enregistrement du coffre-fort correspond à « {query} ». Touchez-le pour l'afficher :", // needs-review
    "tidy.found-cold-records-many": "{n} enregistrements du coffre-fort correspondent à « {query} ». Touchez-en un pour l'afficher :", // needs-review
    "tidy.cold-search-failed": "La recherche dans le coffre-fort a échoué : {error}", // needs-review
    "tidy.flush-none": "Aucune entrée de journal de plus de {days} jours dans reflections.md.", // needs-review
    "tidy.flush-moving-one": "Déplacement d'1 entrée vers archive_reflections.md...", // needs-review
    "tidy.flush-moving-many": "Déplacement de {n} entrées vers archive_reflections.md...", // needs-review
    "tidy.flush-archived-one": "1 entrée archivée dans archive_reflections.md.", // needs-review
    "tidy.flush-archived-many": "{n} entrées archivées dans archive_reflections.md.", // needs-review
    "tidy.flush-failed-list": "⚠ {n} en échec : {list}", // needs-review
    "tidy.flush-failed": "Échec du déplacement des entrées : {error}", // needs-review
    "tidy.flush-confirm-one": "1 entrée de journal de plus de {days} jours — la déplacer vers l'archive ?\n\nEntrée qui sera déplacée :\n{list}", // needs-review
    "tidy.flush-confirm-many": "{n} entrées de journal de plus de {days} jours — toutes les déplacer vers l'archive ?\n\nEntrées qui seront déplacées :\n{list}", // needs-review
    "tidy.flush-download-move": "Télécharger le zip + Déplacer", // needs-review
    "tidy.flush-move-n": "Déplacer {n} vers l'archive", // needs-review
    "tidy.cancelled": "Annulé.", // needs-review
    "tidy.audit-running-quick": "Audit rapide en cours sur {scope}...", // needs-review
    "tidy.audit-failed": "L'audit a échoué : {error}", // needs-review
    "tidy.audit-estimate-failed": "Impossible d'estimer le coût : {error}", // needs-review
    "tidy.audit-deep-confirm": "⚡ Lancer l'analyse approfondie ?\n\nPortée : {scope} · {records} enregistrements dans {files} fichiers\nCoût estimé : {cost} (plafond : {cap})\n\nAjoute les Quasi-doublons (jugés par Haiku) et les Noms discordants (gratuit, sans IA) aux résultats de l'analyse rapide.", // needs-review
    "tidy.audit-large": "⚠ C'est un gros audit. Pensez à lancer d'abord /audit deep archived pour nettoyer la mémoire active et l'archive avant d'analyser le coffre-fort avec /audit deep all.", // needs-review
    "tidy.audit-deep-cancelled": "Analyse approfondie annulée — aucun appel à l'API.", // needs-review
    "tidy.audit-run-deep": "Lancer l'analyse approfondie", // needs-review
    "tidy.audit-run-deep-estimate": "Lancer l'analyse approfondie (estimer le coût)", // needs-review
    "tidy.audit-running-deep": "Analyse approfondie en cours sur {scope}...", // needs-review
    "tidy.audit-deep-failed": "L'analyse approfondie a échoué : {error}", // needs-review
    "tidy.audit-last": "Dernier audit : {time}", // needs-review
    "tidy.audit-first": "Premier audit de cette mémoire.", // needs-review
    "tidy.audit-header-quick-one": "Audit de la mémoire (analyse rapide, gratuite) — 1 résultat · portée : {scope}", // needs-review
    "tidy.audit-header-quick-many": "Audit de la mémoire (analyse rapide, gratuite) — {n} résultats · portée : {scope}", // needs-review
    "tidy.audit-header-deep-one": "Audit de la mémoire (analyse approfondie) — 1 résultat · portée : {scope}", // needs-review
    "tidy.audit-header-deep-many": "Audit de la mémoire (analyse approfondie) — {n} résultats · portée : {scope}", // needs-review
    "tidy.audit-skipped": "{icon} {label} (ignoré — analyse approfondie uniquement)", // needs-review
    "tidy.cat.broken-characters": "Caractères abîmés", // needs-review
    "tidy.cat.format-violations": "Erreurs de format", // needs-review
    "tidy.cat.date-inconsistencies": "Dates incohérentes", // needs-review
    "tidy.cat.duplicate-headers": "Titres en double", // needs-review
    "tidy.cat.near-duplicates": "Quasi-doublons", // needs-review
    "tidy.cat.name-mismatches": "Noms discordants", // needs-review
    "tidy.cat.photo-issues": "Problèmes de photos", // needs-review
    "tidy.audit-copy": "  (copie {i} sur {n})", // needs-review
    "tidy.audit-line": " — ligne {n}", // needs-review
    "tidy.audit-heading": "{file} → titre : « {section} »", // needs-review
    "tidy.audit-expected": "Attendu : {value}", // needs-review
    "tidy.audit-header-vs-created": "Date du titre {header} ≠ Créé {created}", // needs-review
    "tidy.audit-stale-due": "Toujours ouvert avec une échéance passée ({due})", // needs-review
    "tidy.audit-dup-detail": "Le même titre apparaît plusieurs fois dans ce fichier. Ouvrez chaque copie et fusionnez-les ou supprimez celles en trop.", // needs-review
    "tidy.audit-open-name": "Ouvrir : {name}", // needs-review
    "tidy.audit-open": "Ouvrir", // needs-review
    "tidy.audit-ignore": "Ignorer", // needs-review
    "tidy.audit-ignored": "Ignoré", // needs-review
    "tidy.audit-ignore-failed": "Impossible d'enregistrer l'élément ignoré : {error}", // needs-review
    "tidy.deleting": "Suppression…", // needs-review
    "tidy.deleted": "Supprimé", // needs-review
    "tidy.audit-cannot-open": "Ouverture impossible — référence de fichier ou de section manquante.", // needs-review
    "tidy.audit-open-manually": "Ouvrez {file} → {section} manuellement.", // needs-review
    "tidy.scanning-verbose": "Recherche d'enregistrements verbeux dans {file}...", // needs-review
    "tidy.no-verbose": "Aucun enregistrement verbeux — la mémoire est bien compacte.", // needs-review
    "tidy.compact-review-failed": "La révision de la compaction a échoué : {error}", // needs-review
    "tidy.compact-count-one": "1 enregistrement verbeux trouvé — touchez Charger pour choisir le niveau de compaction", // needs-review
    "tidy.compact-count-many": "{n} enregistrements verbeux trouvés — touchez Charger sur chacun pour choisir le niveau de compaction", // needs-review
    "tidy.load": "Charger", // needs-review
    "tidy.collapse": "▲ Replier", // needs-review
    "tidy.smaller": "~{n} % plus court", // needs-review
    "tidy.compact-level": "Niveau de compaction :", // needs-review
    "tidy.level-normal": "Normal", // needs-review
    "tidy.level-medium": "Moyen", // needs-review
    "tidy.level-high": "Élevé", // needs-review
    "tidy.level-warn-medium": "Les anciennes entrées de la chronologie seront résumées. Relisez attentivement.", // needs-review
    "tidy.level-warn-high": "⚠ Agressif — ne garde que l'essentiel. Relisez chaque ligne avant d'enregistrer.", // needs-review
    "tidy.before": "AVANT", // needs-review
    "tidy.after": "APRÈS — modifiez ci-dessous", // needs-review
    "tidy.could-not-load-original": "Impossible de charger l'original.", // needs-review
    "tidy.no-compaction": "(Aucune compaction nécessaire à ce niveau)", // needs-review
    "tidy.error": "Erreur : {error}", // needs-review
    "tidy.compacting-one": "Compaction d'1 section...", // needs-review
    "tidy.compacting-many": "Compaction de {n} sections...", // needs-review
    "tidy.compacted": "Compactés : {list} · {kb} Ko économisés dans la mémoire de travail", // needs-review
    "tidy.val-empty": "Impossible d'enregistrer un contenu vide.", // needs-review
    "tidy.val-first-line": "La première ligne doit être le titre ## avec un nom — par ex. « ## {title} »", // needs-review
    "tidy.val-header-changed": "Le titre a changé — gardez « ## {title} » en première ligne", // needs-review
    "tidy.val-too-short": "Le contenu semble trop court — il a peut-être été effacé par erreur", // needs-review
    "tidy.tier-label-active": "Active", // needs-review
    "tidy.tier-label-archive": "Archive", // needs-review
    "tidy.tier-label-cold": "Coffre-fort", // needs-review
    "tidy.move-to-tier": "Déplacer vers {tier} ?", // needs-review
    "tidy.save-failed-short": "Échec de l'enregistrement.", // needs-review
    "tidy.save-before-move-failed": "Échec de l'enregistrement avant le déplacement.", // needs-review
    "tidy.move-failed-short": "Échec du déplacement.", // needs-review
    "tidy.unsupported-move": "Ce changement de niveau n'est pas possible.", // needs-review
    "tidy.moved-to-tier": "« {section} » a été déplacé vers {tier}.", // needs-review
    "tidy.close-failed": "Impossible de fermer : {error}", // needs-review
    "tidy.reopen-failed": "Impossible de rouvrir : {error}", // needs-review
    "tidy.not-found": "« {section} » introuvable.", // needs-review
    "tidy.find-none": "Aucun résultat", // needs-review
    "tidy.find-pos": "{i} sur {n} · « {word} »", // needs-review
    "tidy.health-stat": "**{active}K actif + {archive}K archive · {pct} % du budget de Claude au total.**", // needs-review
    "tidy.health-intro-a": "📦 Votre mémoire commence à se remplir — {stat}\n\nLa mémoire de WhosWhoZoo a trois niveaux — c'est le bon moment pour découvrir le deuxième.\n\n  • Active — ce qui est chargé dans chaque discussion\n  • Archive — les anciens enregistrements, chargés seulement quand 📦 Archive est activé\n  • Coffre-fort — consultable pour toujours, jamais chargé automatiquement (on y reviendra quand vous en aurez besoin)\n\nQuand la mémoire active se remplit, vous pouvez faire de la place de plusieurs façons :\n\n  • /archive-review — l'IA suggère des enregistrements à archiver\n  • /compact-review — l'IA suggère des enregistrements verbeux à resserrer\n  • /browse people (ou tout autre fichier) — voir tous les enregistrements triés par taille\n  • Ouvrez un enregistrement avec /edit [nom] et touchez → Archive pour le déplacer vous-même\n\nRien ne presse. Faites-le quand vous aurez cinq minutes.", // needs-review
    "tidy.health-intro-ab": "📦 Votre mémoire se remplit — {stat}\n\nVous avez commencé à archiver (bien — c'est le deuxième niveau). C'est le bon moment pour découvrir le troisième :\n\n  • Active + Archive — ce que vous connaissez déjà\n  • **Coffre-fort** — conservé pour toujours, consultable avec /recall, jamais chargé automatiquement. Taille illimitée.\n\nDeux options à partir d'ici :\n\n  • /archive-review — archiver davantage d'enregistrements actifs\n  • /deep-review — passer les anciens enregistrements archivés au coffre-fort\n\nPour voir ce que vous avez : /browse archive people affiche les personnes archivées triées par taille. Depuis n'importe quelle fenêtre /edit [nom], le bouton → Coffre-fort déplace directement un enregistrement. Ils restent les vôtres — /recall [nom ou sujet] retrouve instantanément tout ce qui est au coffre-fort.", // needs-review
    "tidy.health-intro-b": "📦 Vous avez une archive importante — {stat}\n\nVous archivez régulièrement. Le troisième niveau est ce qui permet de continuer à grandir sur le long terme :\n\n**Coffre-fort** — des enregistrements que vous gardez mais qui ne sont jamais chargés automatiquement. Consultables avec /recall [nom ou sujet]. **Illimité.**\n\nTrois façons de commencer :\n\n  • /deep-review — l'IA repère les enregistrements archivés à déplacer\n  • /browse archive people — voir les enregistrements archivés triés par taille et choisir les plus lourds\n  • /edit [nom] → touchez → Coffre-fort pour en déplacer un directement\n\nRien n'est supprimé. /recall le retrouve ; /restore [nom] annule un déplacement.", // needs-review
    "tidy.nudge-stat": "{pct} % au total ({active}K actif + {archive}K archive)", // needs-review
    "tidy.nudge-info-a": "📦 Mémoire à {stat}. /archive-review pour voir des suggestions, ou /browse pour voir les enregistrements par taille.", // needs-review
    "tidy.nudge-info-ab": "📦 Mémoire à {stat}. /archive-review pour passer d'active → archive, ou /deep-review pour commencer à passer de l'archive → coffre-fort.", // needs-review
    "tidy.nudge-info-b": "📦 Mémoire à {stat}. /deep-review pour passer les anciens éléments archivés au coffre-fort. /browse archive pour les voir par taille.", // needs-review
    "tidy.nudge-warn-a": "⚠ Mémoire à {stat}. La mémoire active se remplit — /archive-review ou /compact-review pour faire de la place.", // needs-review
    "tidy.nudge-warn-ab": "⚠ Mémoire à {stat}. /archive-review et /deep-review aident tous les deux. /restore [nom] si vous déplacez quelque chose par erreur.", // needs-review
    "tidy.nudge-warn-b": "⚠ Mémoire à {stat}. Lancez /deep-review bientôt — le total approche la limite de Claude. /browse archive montre ce qui pèse le plus.", // needs-review
    "tidy.nudge-crit-a": "🚨 Mémoire à {stat}. Presque à la limite de contexte de Claude. Lancez /archive-review maintenant pour archiver des enregistrements.", // needs-review
    "tidy.nudge-crit-ab": "🚨 Mémoire à {stat}. Activer l'Archive dépassera la fenêtre de contexte de Claude. Lancez /archive-review et /deep-review maintenant.", // needs-review
    "tidy.nudge-crit-b": "🚨 Mémoire à {stat}. Activer l'Archive dépassera la fenêtre de contexte de Claude — votre message échouera. Lancez /deep-review maintenant.", // needs-review
    "help.summary-intro": "Tapez / pour voir toutes les commandes avec leur description.", // needs-review
    "help.most-useful": "Les plus utiles :", // needs-review
    "help.line-edit": "/edit [recherche]   — parcourir et modifier les enregistrements (gratuit)", // needs-review
    "help.line-references": "/references [sujet] — chercher dans toute la mémoire", // needs-review
    "help.line-archive": "/archive [recherche] — ranger un enregistrement dans le classeur", // needs-review
    "help.line-recall": "/recall [recherche] — parcourir ou chercher dans le coffre-fort", // needs-review
    "help.line-costs": "/costs              — voir vos dépenses d'API", // needs-review
    "help.line-cls": "/cls                — effacer la conversation", // needs-review
    "help.no-internet": "Claude répond uniquement à partir de vos fichiers de mémoire — sans accès à Internet.", // needs-review
    "help.full-link": "Référence complète des commandes et guide des coûts →", // needs-review
    "security.title": "Historique des connexions :", // needs-review
    "security.none": "Aucune connexion enregistrée pour l'instant.", // needs-review
    "security.unknown-location": "lieu inconnu", // needs-review
    "security.count-one": "{n} session (jusqu'à 20 conservées). Lieu fourni par la géolocalisation de Cloudflare.", // needs-review
    "security.count-many": "{n} sessions (jusqu'à 20 conservées). Lieu fourni par la géolocalisation de Cloudflare.", // needs-review
    "security.load-failed": "Impossible de charger l'historique des connexions : {error}", // needs-review
    "contacts.none": "Aucun contact trouvé dans {file}. Vérifiez qu'il s'agit d'un export vCard (.vcf) ou CSV de votre application de contacts.", // needs-review
    "contacts.warn-tokens": "\nTokens ajoutés (estimation) : ~{n}.", // needs-review
    "contacts.warn-batch": " Si la mémoire est presque pleine, pensez à importer un lot plus petit.", // needs-review
    "contacts.found-one": "1 contact trouvé dans {file}.{warn}", // needs-review
    "contacts.found-many": "{n} contacts trouvés dans {file}.{warn}", // needs-review
    "contacts.import-btn": "Importer {n}", // needs-review
    "contacts.importing": "Importation {i} / {n}…", // needs-review
    "contacts.importing-name": "Importation {i} / {n} — {name}", // needs-review
    "contacts.added-one": "1 nouvel enregistrement ajouté", // needs-review
    "contacts.added-many": "{n} nouveaux enregistrements ajoutés", // needs-review
    "contacts.skipped": "déjà existants (ignorés) : {n}", // needs-review
    "contacts.failed": "en échec : {n}", // needs-review
    "contacts.done": "✓ Importation terminée — {parts}. Tapez /edit pour parcourir ou mettre à jour un enregistrement.", // needs-review
    "everyday.saved-next": "Enregistré. Modification suivante — {i} sur {n}. Touchez Enregistrer ou dites-moi quoi changer.", // needs-review
    "everyday.saved-plain": "Enregistré.", // needs-review
    "everyday.op-warnings": " · ⚠ Avertissements : {list}", // needs-review
    "everyday.reopened-updated": "Rouvert et mis à jour — {file} ✓{warn}\n\n{summary}", // needs-review
    "everyday.saved-confirmed": "Enregistré et vérifié — {file} ✓{warn}\n\n{summary}", // needs-review
    "everyday.saved-not-visible": "Enregistré — {file} (l'écriture est faite, mais la section n'apparaît pas encore à la relecture)", // needs-review
    "everyday.saved-unverified": "Enregistré — {file} (impossible de vérifier, vérifiez votre connexion)", // needs-review
    "everyday.saved-no-readback": "Enregistré · impossible de vérifier par relecture", // needs-review
    "everyday.saved-verified": "Enregistré et vérifié.", // needs-review
    "everyday.closed-loop-exists": "Une boucle fermée nommée « {title} » existe déjà. Vous pouvez l'ouvrir pour la rouvrir ou la relire, ou me demander de créer une nouvelle liste avec un autre nom.", // needs-review
    "everyday.couldnt-save": "Impossible d'enregistrer : {error}", // needs-review
    "everyday.couldnt-save-create": "Impossible d'enregistrer : {error}\n\nDemandez-moi d'abord de créer un nouvel enregistrement pour {name}, puis je pourrai y ajouter des informations.", // needs-review
    "everyday.this-person": "cette personne", // needs-review
    "everyday.cancelled-nothing": "Annulé — rien n'a été enregistré.", // needs-review
    "everyday.back-unsaved": "Vous avez des modifications ici. Touchez d'abord Enregistrer ou Annuler.", // needs-review
    "everyday.back-busy": "Encore en cours. Patientez un instant.", // needs-review
    "everyday.cancelled-more": "Annulé — rien n'a été enregistré. Les autres modifications proposées ont aussi été abandonnées.", // needs-review
    "everyday.checklist-failed": "Impossible de mettre à jour : {error}", // needs-review
    "everyday.delete-photo": "Supprimer la photo", // needs-review
    "everyday.photo-r2-missing": "Le stockage des photos (R2) n'est pas configuré sur votre worker.", // needs-review
    "everyday.upload-failed": "Échec de l'envoi : {error}", // needs-review
    "everyday.src-view": "🔗 Voir les sources", // needs-review
    "everyday.src-checking": "🔗 Vérification des sources…", // needs-review
    "everyday.src-finding": "🔗 Recherche des sources…", // needs-review
    "everyday.src-relabeled-one": "La réponse cite {names}, qui n'est pas un enregistrement de vos notes. Ces enregistrements correspondent à ce qu'elle dit — ce n'est peut-être pas exactement de là que cela vient.", // needs-review
    "everyday.src-relabeled-many": "La réponse cite {names}, qui ne sont pas des enregistrements de vos notes. Ces enregistrements correspondent à ce qu'elle dit — ce n'est peut-être pas exactement de là que cela vient.", // needs-review
    "everyday.src-none": "Aucun enregistrement précis n'a servi pour cette réponse.", // needs-review
    "everyday.src-guessed": "Cette réponse ne cite aucune source. Ces enregistrements correspondent seulement aux noms mentionnés — ce n'est peut-être pas de là que cela vient.", // needs-review
    "everyday.src-unverified-one": "Impossible de vérifier l'un d'eux dans vos notes pour le moment.", // needs-review
    "everyday.src-unverified-many": "Impossible de vérifier {n} d'entre eux dans vos notes pour le moment.", // needs-review
    "everyday.src-ambiguous": "La réponse cite {names}, qui ne désigne pas un seul enregistrement : impossible de savoir lequel était visé.", // needs-review
    "everyday.src-missing-one": "Cité par la réponse mais introuvable dans vos notes : {names}. Prenez avec prudence ce qu'elle dit de cet enregistrement.", // needs-review
    "everyday.src-missing-many": "Cités par la réponse mais introuvables dans vos notes : {names}. Prenez avec prudence ce qu'elle dit de ces enregistrements.", // needs-review
    "everyday.journal-usage": "Utilisation : /journal <votre entrée>\n\nOu maintenez l'orbe appuyé en mode conversation pour commencer un journal vocal.", // needs-review
    "everyday.polishing": "Mise au propre de l'entrée...", // needs-review
    "everyday.journal-summary": "Entrée de journal · {summary}", // needs-review
    "everyday.journal-summary-date": "Entrée de journal · {date} {time}", // needs-review
    "everyday.cmd-partial": "On dirait que vous avez commencé à taper une commande. Tapez quelques lettres de plus et utilisez ↑/↓ pour choisir dans le menu, ou /help pour la liste complète.", // needs-review
    "everyday.cmd-unknown": "Commande inconnue : {cmd}\n\nTapez / et utilisez les flèches ↑/↓ pour choisir dans le menu, ou /help pour la liste complète. Si vous vouliez envoyer « {cmd} » comme texte, retirez la barre oblique du début.", // needs-review
    "everyday.cache-new": "⚡ nouvelle session", // needs-review
    "model.quick": "Rapide", // needs-review
    "model.thorough": "Approfondi", // needs-review
    "everyday.badge-full": "plein à {pct}", // needs-review
    "header.vault": "Coffre-fort", // needs-review
    "everyday.vault-in-context": "enregistrement du coffre-fort dans la discussion", // needs-review
    "everyday.vault-clear": "retirer", // needs-review
    "everyday.cache-hit": "💾 moins cher", // needs-review
    "cmd.cost-legend": "¢ coûte quelques centimes au plus · $ coûte à peu près un message de discussion", // needs-review
    "notes.title": "Mes notes", // needs-review
    "notes.search": "Chercher dans toutes les notes", // needs-review
    "notes.all": "Toutes", // needs-review
    "notes.back": "Retour", // needs-review
    "notes.edit": "Modifier", // needs-review
    "notes.ask": "Poser une question", // needs-review
    "notes.ask-start": "À propos de {title} :", // needs-review
    "notes.empty": "Rien ici pour l'instant.", // needs-review
    "notes.no-match": "Aucun résultat.", // needs-review
    "notes.archived": "Archivée", // needs-review
    "notes.archive-off": "Les notes archivées ne sont pas incluses. Pour les ajouter, activez 📦 Archive dans le chat.", // needs-review
    "notes.closed": "Fermées", // needs-review
    "notes.due": "Échéance : {date}", // needs-review
    "notes.due-today": "À faire aujourd'hui", // needs-review
    "notes.overdue": "En retard : échéance le {date}", // needs-review
    "notes.tasks-done": "{done} sur {total} faites", // needs-review
    "notes.load-failed": "Impossible de charger vos notes : {error}", // needs-review
    "menu.title": "Menu", // needs-review
    "menu.loops": "Boucles ouvertes", // needs-review
    "menu.loops-none": "Aucune boucle ouverte pour le moment.", // needs-review
    "menu.journal": "Journal", // needs-review
    "menu.vault": "Chercher dans le coffre-fort", // needs-review
    "menu.clean": "Ranger la mémoire", // needs-review
    "menu.transfer": "Envoyer vers mon autre appareil", // needs-review
    "menu.help": "Aide", // needs-review
    "menu.journal-write": "Écrire une entrée", // needs-review
    "menu.journal-past": "Entrées précédentes", // needs-review
    "menu.clean-check": "Rechercher des problèmes", // needs-review
    "menu.clean-archive": "Déplacer les anciennes fiches vers les archives", // needs-review
    "menu.clean-shorten": "Raccourcir les fiches longues", // needs-review
    "menu.clean-vault": "Déplacer les anciennes fiches vers le coffre-fort", // needs-review
    "everyday.analyzing-verbosity": "Analyse de la longueur de « {section} »...", // needs-review
    "everyday.updates-ready-many": "{n} modifications de mémoire prêtes — 1 sur {n} en cours de relecture. Touchez Enregistrer ou dites-moi quoi changer.", // needs-review
    "everyday.update-ready": "Modification de mémoire prête — touchez Enregistrer ou dites-moi quoi changer.", // needs-review

    // ---- Photo UI ----
    "photo.strip.label":         "Photos ({n})", // needs-review
    "photo.strip.add":           "Ajouter une photo", // needs-review

    // ---- Audit actions ----
    "audit.btn-delete-r2":       "Supprimer de R2", // needs-review
    "audit.btn-open-record":     "Ouvrir l'enregistrement", // needs-review
  },

  hi: {
    // ---- Setup screen ----
    "setup.subtitle-new":       "शुरू करने के लिए अपनी मेमोरी को कनेक्ट करें।", // needs-review
    "setup.subtitle-recovery":  "अपनी फ्रेज़ रीसेट करने के लिए Access Key दर्ज करें।", // needs-review
    "setup.privacy-note":       "आपकी नोट्स आपके अपने निजी अकाउंट में सेव होती हैं — कभी AI ट्रेनिंग के लिए इस्तेमाल नहीं होतीं, और कभी हम तक नहीं पहुँचतीं।", // needs-review
    "setup.label-worker-url":   "Worker URL",
    "setup.label-access-key":   "Access Key",
    "setup.label-access-key-hint": "(सेटअप से)", // needs-review
    "setup.label-passphrase":   "एक फ्रेज़ चुनें", // needs-review
    "setup.label-confirm":      "फ्रेज़ की पुष्टि करें", // needs-review
    "setup.ph-worker-url":      "https://your-worker.workers.dev",
    "setup.ph-access-key":      "अपनी access key पेस्ट करें", // needs-review
    "setup.ph-passphrase":      "कम से कम 12 अक्षर", // needs-review
    "setup.ph-confirm":         "फ्रेज़ की पुष्टि करें", // needs-review
    "setup.btn-setup":          "सेट अप करें", // needs-review
    "setup.btn-setup-loading":  "सेट अप हो रहा है…", // needs-review
    "setup.link-how":           "यह कैसे काम करता है? →", // needs-review

    // ---- Login screen ----
    "login.subtitle-new-visitor": "WhosWhoZoo एक पर्सनल मेमोरी ऐप है — हर यूज़र अपनी कॉपी चलाता है। अगर यह आपकी है तो साइन इन करें, या अपनी सेट अप करने के लिए whoszoo.app पर जाएँ।", // needs-review
    "login.subtitle-returning": "वापस स्वागत है। जारी रखने के लिए अपनी फ्रेज़ दर्ज करें।", // needs-review
    "login.label-passphrase":   "फ्रेज़", // needs-review
    "login.ph-passphrase":      "अपनी फ्रेज़ दर्ज करें", // needs-review
    "login.btn-unlock":         "अनलॉक करें", // needs-review
    "login.btn-unlock-loading": "अनलॉक हो रहा है…", // needs-review
    "login.btn-biometric":      "फिंगरप्रिंट का उपयोग करें", // needs-review
    "login.btn-forgot":         "फ्रेज़ भूल गए? रीसेट करने के लिए access key का उपयोग करें →", // needs-review

    // ---- Settings panel ----
    "settings.title":           "सेटिंग्स", // needs-review
    "settings.btn-back":        "← ऐप पर वापस जाएँ", // needs-review
    "settings.btn-change-passphrase": "फ्रेज़ बदलें", // needs-review
    "settings.btn-signout":     "साइन आउट करें", // needs-review
    "settings.btn-help":        "सहायता और दस्तावेज़", // needs-review
    "settings.btn-share":       "किसी दोस्त को WhosWhoZoo सुझाएँ", // needs-review
    "settings.share-message":   "WhosWhoZoo — एक निजी मेमोरी ऐप। याद रखने लायक बातें मैं इसे बता देता हूँ — लोग, बातचीत, अधूरे काम — और बाद में इससे पूछ लेता हूँ।",  // needs-review
    "settings.share-copied":    "मैसेज कॉपी हो गया — लिंक whoszoo.app पर जाता है", // needs-review
    "settings.share-failed":    "कॉपी नहीं हो सका — लिंक है whoszoo.app", // needs-review
    "settings.access-key-note": "Access Key को <a href='https://whoszoo.app/setup' target='_blank' rel='noopener'>whoszoo.app/setup</a> पर बदला जा सकता है", // needs-review
    "settings.label-voice":        "वॉयस इनपुट", // needs-review
    "settings.opt-auto":           "Auto",
    "settings.opt-whisper":        "Whisper (सटीक)", // needs-review
    "voice.privacy.body":          "🎙 आपके पहले वॉयस सेशन से पहले एक बात। Auto मोड तेज़ और मुफ़्त है, लेकिन Chrome और Edge पर यह आपकी रिकॉर्डिंग Google की वॉयस सेवा को भेजता है, आपके अपने Worker से होकर नहीं। रोज़मर्रा के सवालों के लिए यह ठीक सौदा है। कुछ गोपनीय बोलने जा रहे हैं? Whisper ऑडियो को आपके Worker से होकर Cloudflare की AI सेवा तक भेजता है, जो उस पर ट्रेनिंग नहीं करती और न उसे सहेजकर रखती है, और यह Cloudflare के मुफ़्त दैनिक भत्ते के अंतर्गत आता है। इसे कभी भी सेटिंग्स → वॉयस इनपुट में बदल सकते हैं।", // needs-review
    "voice.privacy.switch":        "🔒 Whisper इस्तेमाल करें", // needs-review
    "voice.privacy.keep":          "⚡ Auto ही रखें", // needs-review
    "voice.privacy.switched":      "Whisper पर बदल दिया", // needs-review
    "settings.label-whisper-lang": "वॉयस भाषा", // needs-review
    "settings.label-autolock":     "ऑटो-लॉक", // needs-review
    "settings.opt-never":       "कभी नहीं", // needs-review
    "settings.opt-on":          "चालू", // needs-review
    "settings.opt-off":         "बंद", // needs-review
    "settings.label-cap":       "दैनिक खर्च सीमा", // needs-review
    "settings.label-theme": "रंग-रूप", // needs-review
    "settings.opt-dark": "गहरा", // needs-review
    "settings.opt-light": "हल्का", // needs-review
    "settings.opt-device": "मेरे डिवाइस जैसा", // needs-review
    "settings.label-token-saver":  "वॉइस चैट भूलें", // needs-review
    "settings.hint-token-saver":   "हर बार वॉइस मोड छोड़ने पर नई बातचीत शुरू होती है, जिससे जवाब सस्ते रहते हैं। आपकी मेमोरी पर कोई असर नहीं पड़ता।", // needs-review
    "settings.label-language":  "भाषा", // needs-review
    "settings.toggle-advanced": "उन्नत", // needs-review
    "settings.toggle-apikeys":  "API Keys",
    "settings.label-worker-url-adv":  "Worker URL",
    "settings.hint-worker-url-adv":   "यह तभी बदलें जब आपने नए पते पर री-डिप्लॉय किया हो।", // needs-review
    "settings.btn-test-save":         "टेस्ट करें और सेव करें", // needs-review
    "settings.btn-test-save-loading": "टेस्ट हो रहा है…", // needs-review
    "settings.hint-apikeys":    "केवल लिखने के लिए — वैल्यू आपके worker पर सेव होती हैं। मौजूदा key रखने के लिए खाली छोड़ें।", // needs-review
    "settings.apikey-source-setup": "✓ सेटअप की key उपयोग हो रही है", // needs-review
    "settings.apikey-source-app":   "✓ यहाँ सेव की गई key उपयोग हो रही है", // needs-review
    "voice.allowance-exhausted":   "आज का मुफ़्त Cloudflare वॉइस कोटा खत्म हो गया है। जवाब टेक्स्ट में आते रहेंगे और बोलकर लिखना कल तक रुका है — कृपया टाइप करें।", // needs-review
    "voice.ai-not-configured":     "वॉइस के लिए Cloudflare AI कनेक्शन चाहिए। इसे जोड़ने के लिए whoszoo.app/setup पर अपडेट चलाएँ।", // needs-review
    "voice.recording-kept":        "इस जर्नल रिकॉर्डिंग को टेक्स्ट में नहीं बदला जा सका, इसलिए इसे संभालकर रखा गया है। इसे नीचे सेव करें, फिर बाद में टाइप करें या दोबारा बोलें।", // needs-review
    "voice.recording-download":    "⬇ रिकॉर्डिंग सेव करें", // needs-review
    "voice.fallback-credits":      "आपके ElevenLabs क्रेडिट खत्म हो गए हैं, इसलिए अभी जवाब Asteria या Orion से आएँगे। elevenlabs.io पर टॉप-अप करें, या सेटिंग्स में Asteria या Orion चुनें।", // needs-review
    "voice.fallback-error":        "ElevenLabs ने जवाब नहीं दिया, इसलिए यह जवाब Asteria या Orion से आया।", // needs-review
    "voice.credits-exhausted":     "आपके ElevenLabs क्रेडिट खत्म हो गए हैं, और आज की मुफ़्त Cloudflare आवाज़ भी। elevenlabs.io पर टॉप-अप करने या मध्यरात्रि UTC पर मुफ़्त कोटा रीसेट होने तक जवाब टेक्स्ट में दिखेंगे।", // needs-review
    "voice.unavailable":           "ElevenLabs ने जवाब नहीं दिया, और मुफ़्त Cloudflare आवाज़ भी अभी उपलब्ध नहीं है। फ़िलहाल जवाब टेक्स्ट में दिखेंगे।", // needs-review
    "voice.reload-needed":         "वॉइस मोड को रीफ़्रेश करना होगा — पेज दोबारा लोड करें।", // needs-review
    "settings.apikey-not-configured": "कॉन्फ़िगर नहीं है", // needs-review
    "settings.apikey-btn-save":         "सेव करें", // needs-review
    "settings.apikey-btn-save-loading": "सेव हो रहा है…", // needs-review
    "settings.apikey-btn-clear":         "ओवरराइड हटाएँ", // needs-review
    "settings.apikey-btn-clear-loading": "हटाया जा रहा है…", // needs-review
    "settings.apikey-cleared":   "हटाया गया — इंस्टॉल key का उपयोग हो रहा है।", // needs-review
    "settings.apikey-enter-value": "एक key वैल्यू दर्ज करें।", // needs-review
    "settings.apikey-saved":     "सेव हो गया।", // needs-review
    "settings.fingerprint-unavailable": "फिंगरप्रिंट अनलॉक", // needs-review
    "settings.fingerprint-unavailable-badge": "इस ब्राउज़र पर उपलब्ध नहीं", // needs-review
    "settings.fingerprint-setup": "फिंगरप्रिंट अनलॉक सेट करें", // needs-review
    "settings.fingerprint-remove-badge": "✓ हटाएँ", // needs-review
    "settings.btn-install":         "होम स्क्रीन पर इंस्टॉल करें", // needs-review
    "settings.install-done-badge": "✓ इंस्टॉल हो चुकी", // needs-review
    "settings.install-retry":      "इस पेज पर अभी तैयार नहीं — रीलोड करके देखें।", // needs-review
    "settings.fingerprint-setup-loading": "सेट अप हो रहा है…", // needs-review

    // ---- Change passphrase sub-form ----
    "cp.label-current":  "मौजूदा फ्रेज़", // needs-review
    "cp.label-new":      "नई फ्रेज़", // needs-review
    "cp.label-confirm":  "नई फ्रेज़ की पुष्टि करें", // needs-review
    "cp.ph-current":     "मौजूदा फ्रेज़", // needs-review
    "cp.ph-new":         "कम से कम 12 अक्षर", // needs-review
    "cp.ph-confirm":     "नई फ्रेज़ की पुष्टि करें", // needs-review
    "cp.btn-update":     "फ्रेज़ अपडेट करें", // needs-review
    "cp.btn-back":       "← सेटिंग्स पर वापस", // needs-review

    // ---- Installer link ----
    "install.get-title": "सेट अप करें →", // needs-review
    "install.get-sub":   "whoszoo.app — सेटअप विज़ार्ड, इंस्टॉल गाइड और यह कैसे काम करता है", // needs-review

    // ---- Loading screen ----
    "loading.text": "आपकी यादें लोड हो रही हैं...", // needs-review

    // ---- Chat UI ----
    "chat.cold-storage-cleared": "तिजोरी रिकॉर्ड संदर्भ से हटा दिया गया।", // needs-review
    "chat.cleared":              "Chat साफ हो गया। मेमोरी अभी भी लोड है।", // needs-review
    "chat.biometric-offer":      "अगली बार फ्रेज़ टाइप किए बिना साइन इन करने के लिए फिंगरप्रिंट अनलॉक चालू करें।", // needs-review
    "chat.input-placeholder":    "अपनी मेमोरी से पूछें...", // needs-review
    "chat.attach-placeholder":   "संलग्न फ़ाइल के लिए निर्देश जोड़ें...", // needs-review
    "chat.last-login":           "पिछला लॉगिन: {time}", // needs-review
    "chat.bulk-since-login":     "⚠ आपके आखिरी लॉगिन के बाद {count} डेटा एक्सपोर्ट/इमपोर्ट: {actions}। यदि यह आप नहीं थे, तो अभी अपना फ्रेज़ बदलें।", // needs-review
    "security.method.passphrase":"फ्रेज़", // needs-review
    "security.method.biometric": "बायोमेट्रिक", // needs-review
    "security.method.setup":     "प्रारंभिक सेटअप", // needs-review
    "security.method.recovery":  "Access Key रिकवरी", // needs-review
    "security.method.failed":    "विफल प्रयास", // needs-review
    "security.method.export":    "एन्क्रिप्टेड एक्सपोर्ट", // needs-review
    "security.method.export-plain":"प्लेन-टेक्स्ट एक्सपोर्ट", // needs-review
    "security.method.import":    "इमपोर्ट (मेमोरी ओवरराइट)", // needs-review
    "modal.reauth-title":        "पुष्टि करें कि यह आप ही हैं", // needs-review
    "modal.reauth-desc":         "यह आपकी मेमोरी की पूरी कॉपी बनाता या पुनःस्थापित करता है। जारी रखने के लिए अपना फ्रेज़ दर्ज करें।", // needs-review
    "modal.reauth-ph":           "अपना फ्रेज़ दर्ज करें", // needs-review
    "modal.reauth-wrong":        "फ्रेज़ गलत।", // needs-review
    "chat.audit-ignored-time":   "· {time} को नज़रअंदाज़ किया", // needs-review
    "chat.photo-one-at-a-time":    "⚠ कृपया एक बार में एक फ़ोटो जोड़ें — प्रति संदेश एक इमेज अटैच करें और मुझसे सेव करने के लिए कहें।", // needs-review
    "chat.photo-data-unavailable": "⚠ फ़ोटो डेटा उपलब्ध नहीं है — फ़ोटो अटैच करें और फिर से कोशिश करें।", // needs-review
    "chat.photo-r2-required":      "⚠ फ़ोटो के लिए R2 स्टोरेज चाहिए। सहायता → R2 सेटअप देखें — यह Cloudflare के फ्री टियर पर मुफ़्त है।", // needs-review
    "chat.photo-upload-failed":    "⚠ फ़ोटो अपलोड विफल: {error}", // needs-review
    "chat.photo-added":            "📷 {name} के रिकॉर्ड में फ़ोटो जोड़ी गई।", // needs-review
    "chat.photo-saved-partial":    "⚠ फ़ोटो स्टोरेज में सेव हुई पर {name} का रिकॉर्ड अपडेट नहीं हो पाया: {error}। उनके ### Photos सेक्शन में मैन्युअल रूप से – Photo: {filename} जोड़ें।", // needs-review
    "chat.photo-save-failed":      "⚠ फ़ोटो सेव विफल: {error}", // needs-review
    "chat.photo-zip-summary":      "ZIP एक्सपोर्ट हुआ — {done}/{total} फ़ोटो शामिल।", // needs-review
    "chat.photo-restore-progress": "फ़ोटो रिस्टोर हो रही हैं ({done} में से {total})…", // needs-review
    "chat.photo-restore-all":      "{n} फ़ोटो रिस्टोर हुई", // needs-review
    "chat.photo-restore-none":     "⚠ फ़ोटो रिस्टोर नहीं हुईं — इस worker पर R2 कॉन्फ़िगर नहीं है", // needs-review
    "chat.photo-restore-partial":  "{done}/{total} फ़ोटो रिस्टोर हुईं (कुछ विफल)", // needs-review
    "time.days-ago-one":         "1 दिन पहले", // needs-review
    "time.days-ago-many":        "{n} दिन पहले", // needs-review
    "time.hours-ago-one":        "1 घंटा पहले", // needs-review
    "time.hours-ago-many":       "{n} घंटे पहले", // needs-review
    "time.minutes-ago-one":      "1 मिनट पहले", // needs-review
    "time.minutes-ago-many":     "{n} मिनट पहले", // needs-review
    "time.just-now":             "अभी-अभी", // needs-review

    // ---- Modals — Preview ----
    "modal.preview-title": "मेमोरी प्रीव्यू", // needs-review
    "modal.btn-cancel":    "रद्द करें", // needs-review
    "modal.btn-save":      "सेव करें", // needs-review

    // ---- Modals — Archive Review ----
    "modal.archive-title":      "आर्काइव समीक्षा", // needs-review
    "modal.btn-archive-cancel": "रद्द करें", // needs-review
    "modal.btn-archive-confirm": "चुने हुए आर्काइव करें ({n})", // needs-review

    // ---- Modals — Vault Review ----
    "modal.deep-title":      "तिजोरी समीक्षा", // needs-review
    "modal.btn-deep-cancel": "रद्द करें", // needs-review
    "modal.btn-deep-confirm": "तिजोरी में ले जाएँ ({n})", // needs-review

    // ---- Modals — Compact Review ----
    "modal.compact-title":      "कॉम्पैक्ट समीक्षा", // needs-review
    "modal.btn-compact-cancel": "रद्द करें", // needs-review
    "modal.btn-compact-confirm": "चुने हुए कॉम्पैक्ट करें ({n})", // needs-review
    "compact.tally-one":        "1 प्रीव्यू लोड हुआ · अनुमान ¢{cost}", // needs-review
    "compact.tally-many":       "{n} प्रीव्यू लोड हुए · अनुमान ¢{cost}", // needs-review

    // ---- Modals — Edit ----
    "modal.edit-title":      "रिकॉर्ड संपादित करें", // needs-review
    "modal.btn-edit-cancel": "रद्द करें", // needs-review
    "modal.btn-edit-save":   "सेव करें", // needs-review
    "modal.btn-edit-delete": "रिकॉर्ड हटाएँ", // needs-review
    "modal.btn-move":        "ले जाएँ", // needs-review

    // ---- Modals — Delete ----
    "modal.delete-title":       "रिकॉर्ड हटाएँ", // needs-review
    "modal.delete-warning":     "यह रिकॉर्ड मेमोरी से स्थायी रूप से हटा देगा। यह पूर्ववत नहीं किया जा सकता।", // needs-review
    "modal.delete-confirm-hint": "पुष्टि के लिए delete टाइप करें", // needs-review
    "modal.delete-ph":          "पुष्टि के लिए \"delete\" टाइप करें", // needs-review
    "modal.btn-delete-cancel":  "रद्द करें", // needs-review
    "modal.btn-delete-confirm": "हटाएँ", // needs-review

    // ---- Modals — Access Key Gate ----
    "modal.btn-access-cancel": "रद्द करें", // needs-review
    "modal.btn-access-confirm": "जारी रखें", // needs-review

    // ---- Modals — Export Zip ----
    "modal.export-zip-title":        "प्लेन टेक्स्ट फ़ाइलें एक्सपोर्ट करें", // needs-review
    "modal.export-zip-confirm-hint": "पुष्टि के लिए unencrypted टाइप करें कि आप समझ गए हैं।", // needs-review
    "modal.export-zip-ph":           "पुष्टि के लिए \"unencrypted\" टाइप करें", // needs-review
    "modal.btn-export-zip-cancel":   "रद्द करें", // needs-review
    "modal.btn-export-zip-confirm":  "Zip डाउनलोड करें", // needs-review

    // ---- Modals — Reset ----
    "modal.reset-title":       "मेमोरी सिस्टम रीसेट करें", // needs-review
    "modal.reset-confirm-hint": "पुष्टि के लिए reset टाइप करें", // needs-review
    "modal.reset-ph":          "पुष्टि के लिए \"reset\" टाइप करें", // needs-review
    "modal.reset-name-hint":   "इस सिस्टम के लिए नया नाम", // needs-review
    "modal.reset-name-ph":     "पहला नाम", // needs-review
    "modal.btn-reset-cancel":  "रद्द करें", // needs-review
    "modal.btn-reset-confirm": "मेमोरी रीसेट करें", // needs-review

    // ---- Modals — Export Backup ----
    "modal.export-title":       "मेमोरी बैकअप एक्सपोर्ट करें", // needs-review
    "modal.export-ph-pw":       "पासवर्ड", // needs-review
    "modal.export-ph-pw2":      "पासवर्ड की पुष्टि करें", // needs-review
    "modal.btn-export-cancel":  "रद्द करें", // needs-review
    "modal.btn-export-confirm": "एक्सपोर्ट करें", // needs-review
    "modal.export-include-photos":      "फ़ोटो शामिल करें", // needs-review
    "modal.export-include-photos-hint": "छोटी फ़ाइल के लिए अनचेक करें — आपकी फ़ोटो R2 में सुरक्षित हैं।", // needs-review

    // ---- Modals — Import Backup ----
    "modal.import-title":       "मेमोरी बैकअप इंपोर्ट करें", // needs-review
    "modal.import-ph-pw":       "बैकअप पासवर्ड", // needs-review
    "modal.btn-import-cancel":  "रद्द करें", // needs-review
    "modal.btn-import-decrypt": "डिक्रिप्ट करें", // needs-review
    "modal.btn-import-back":    "← वापस", // needs-review
    "modal.btn-import-cancel2": "रद्द करें", // needs-review
    "modal.btn-import-confirm": "मेमोरी ओवरराइट करें", // needs-review

    // ---- Drop overlay ----
    "drop.label": "फ़ाइल अटैच करने के लिए यहाँ छोड़ें", // needs-review
    "drop.sub":   "Images · PDF · TXT",

    // ---- Toast messages ----
    "toast.fill-worker-key":          "कृपया Worker URL और access key भरें।", // needs-review
    "toast.passphrase-too-short":     "फ्रेज़ कम से कम 12 अक्षरों की होनी चाहिए।", // needs-review
    "toast.passphrase-mismatch":      "फ्रेज़ मेल नहीं खातीं।", // needs-review
    "toast.enter-passphrase":         "अपनी फ्रेज़ दर्ज करें।", // needs-review
    "toast.no-passphrase-set":        "कोई फ्रेज़ सेट नहीं है। सेट अप के लिए access key का उपयोग करें।", // needs-review
    "toast.incorrect-passphrase":     "गलत फ्रेज़।", // needs-review
    "toast.connection-failed":        "सर्वर से कनेक्ट नहीं हो पाया — अपना कनेक्शन जाँचें।", // needs-review
    "toast.worker-fetch-failed":      "Worker तक नहीं पहुँच पाया — URL जाँचें।", // needs-review
    "error.offline": "आप ऑफ़लाइन हैं — आपका संदेश नहीं भेजा गया।", // needs-review
    "error.network": "आपकी मेमोरी तक नहीं पहुँच सके। अपना कनेक्शन जाँचें और फिर से कोशिश करें।", // needs-review
    "error.busy": "Claude अभी व्यस्त है। थोड़ी देर में फिर से कोशिश करें।", // needs-review
    "error.cap": "आज की खर्च सीमा पूरी हो गई है। आप इसे सेटिंग्स में बढ़ा सकते हैं।", // needs-review
    "error.memory-full": "आपकी मेमोरी एक बार में भेजने के लिए बहुत बड़ी है। 📦 आर्काइव बंद करें, या /deep-review से पुराने रिकॉर्ड तिजोरी में भेजें।", // needs-review
    "error.reply-cut": "वह जवाब बहुत लंबा था और बीच में कट गया। अगर आप कुछ लंबा सहेज रहे थे, तो उसे दो या तीन हिस्सों में भेजें।", // needs-review
    "error.session-ended": "आपका सत्र समाप्त हो गया — जारी रखने के लिए अनलॉक करें।", // needs-review
    "error.generic": "कुछ गलत हो गया — आपका संदेश नहीं भेजा गया।", // needs-review
    "error.btn-retry": "फिर से कोशिश करें", // needs-review
    "error.btn-settings": "सेटिंग्स खोलें", // needs-review
    "error.btn-details": "विवरण", // needs-review
    "error.short.offline": "आप ऑफ़लाइन हैं", // needs-review
    "error.short.network": "आपकी मेमोरी तक नहीं पहुँच सके — अपना कनेक्शन जाँचें", // needs-review
    "error.short.busy": "Claude व्यस्त है — थोड़ी देर में फिर से कोशिश करें", // needs-review
    "error.short.cap": "आज की खर्च सीमा पूरी हो गई है (सेटिंग्स → दैनिक खर्च सीमा)", // needs-review
    "error.short.session-ended": "आपका सत्र समाप्त हो गया — अनलॉक करके फिर से कोशिश करें", // needs-review
    "error.short.generic": "कुछ गलत हो गया", // needs-review
    "toast.worker-url-saved":         "Worker URL सेव हो गया।", // needs-review
    "toast.url-empty":                "URL खाली नहीं हो सकता।", // needs-review
    "toast.url-unreachable":          "उस URL तक नहीं पहुँच पाया। पता जाँचें और फिर कोशिश करें।", // needs-review
    "toast.fingerprint-enabled":      "फिंगरप्रिंट अनलॉक चालू हो गया।", // needs-review
    "toast.fingerprint-removed":      "फिंगरप्रिंट अनलॉक हटा दिया गया।", // needs-review
    "toast.fingerprint-remove-failed":"बायोमेट्रिक नहीं हटाया जा सका। फिर कोशिश करें।", // needs-review
    "toast.current-passphrase-required": "अपनी मौजूदा फ्रेज़ दर्ज करें।", // needs-review
    "toast.new-passphrase-too-short": "नई फ्रेज़ कम से कम 12 अक्षरों की होनी चाहिए।", // needs-review
    "toast.new-passphrase-mismatch":  "नई फ्रेज़ मेल नहीं खातीं।", // needs-review
    "toast.nothing-to-copy":          "कॉपी करने के लिए कुछ नहीं है।", // needs-review
    "toast.conversation-copied":      "बातचीत कॉपी हो गई।", // needs-review
    "toast.copy-failed":              "कॉपी विफल हुई — मैन्युअल रूप से चुनें।", // needs-review
    "toast.context-reset":            "नई शुरुआत — मेमोरी अब भी लोड है।", // needs-review
    "toast.mic-denied":               "माइक्रोफ़ोन का एक्सेस नकारा गया।", // needs-review
    "toast.transcription-failed":     "ट्रांसक्रिप्शन विफल हुआ — फिर से कोशिश करें, या अपना संदेश टाइप करें।", // needs-review
    "toast.max-attachments":          "प्रति संदेश अधिकतम {n} अटैचमेंट।", // needs-review
    "toast.attach-add-instructions":  "भेजने से पहले संलग्न फ़ाइल के लिए निर्देश जोड़ें।", // needs-review
    "toast.archive-on":               "फाइलिंग कैबिनेट चालू — पुराने रिकॉर्ड chat और खोज में शामिल।", // needs-review
    "toast.archive-off":              "फाइलिंग कैबिनेट बंद — केवल सक्रिय मेमोरी।", // needs-review
    "toast.autolock-disabled":        "ऑटो-लॉक बंद हो गया।", // needs-review
    "toast.autolock-set":             "ऑटो-लॉक {label} पर सेट हो गया।", // needs-review
    "toast.cap-disabled":             "दैनिक खर्च सीमा बंद हो गई।", // needs-review
    "toast.cap-set":                  "दैनिक खर्च सीमा ${n}/दिन सेट हो गई।", // needs-review
    "toast.cap-save-failed":          "सीमा सेव नहीं हो पाई: {error}", // needs-review
    "toast.model-sonnet":             "गहन पर बदला (ज़्यादा समझदार, ज़्यादा खर्च)", // needs-review
    "toast.model-haiku":              "तेज़ पर बदला (कम खर्च)", // needs-review
    "toast.voice-switched":           "आवाज़: {name}", // needs-review
    "toast.voice-input-set":          "वॉयस इनपुट: {label}", // needs-review
    "toast.photo-delete-failed":      "फ़ोटो नहीं हटाई जा सकी: {error}", // needs-review
    "cmd.desc.archive":                    "एक रिकॉर्ड को आर्काइव में ले जाएँ (फ़ज़ी सर्च)", // needs-review
    "cmd.desc.archive-review":             "AI आर्काइव उम्मीदवार सुझाता है · [file] [deep] [context] जोड़ें", // needs-review
    "cmd.desc.archive-review-ignored":     "नज़रअंदाज़ की गई आर्काइव सुझावें देखें और पुनः चालू करें", // needs-review
    "cmd.desc.deep":                       "एक रिकॉर्ड को तिजोरी में ले जाएँ (कम एक्सेस वाला स्तर)", // needs-review
    "cmd.desc.deep-review":                "AI long-term स्तर से तिजोरी उम्मीदवार सुझाता है", // needs-review
    "cmd.desc.deep-review-ignored":        "नज़रअंदाज़ की गई deep-review सुझावें देखें और पुनः चालू करें", // needs-review
    "cmd.desc.audit":                      "मेमोरी में अखंडता समस्याएँ जाँचें (त्वरित स्कैन, मुफ़्त)", // needs-review
    "cmd.desc.audit-deep":                 "+ AI-सहायता से नज़दीकी-डुप्लीकेट और नाम-मिसमैच पहचान (~3¢)", // needs-review
    "cmd.desc.audit-ignored":              "नज़रअंदाज़ किए गए ऑडिट परिणाम देखें और पुनः चालू करें", // needs-review
    "cmd.desc.restore":                    "आर्काइव या तिजोरी से कोई रिकॉर्ड सक्रिय में वापस लाएँ", // needs-review
    "cmd.desc.cls":                        "दिखाई देने वाला chat साफ करें और Claude का संदर्भ रीसेट करें (बातचीत इतिहास हटता है)", // needs-review
    "cmd.desc.compact":                    "एक विशिष्ट रिकॉर्ड कॉम्पैक्ट करें — प्रीव्यू में Normal/Medium/High चुनें", // needs-review
    "cmd.desc.compact-review":             "सभी चार फ़ाइलों में विस्तृत रिकॉर्ड दिखाएँ", // needs-review
    "cmd.desc.compact-review-people":      "people.md के विस्तृत रिकॉर्ड दिखाएँ", // needs-review
    "cmd.desc.compact-review-loops":       "loops.md के विस्तृत रिकॉर्ड दिखाएँ", // needs-review
    "cmd.desc.compact-review-fragments":   "fragments.md के विस्तृत रिकॉर्ड दिखाएँ", // needs-review
    "cmd.desc.compact-review-reflections": "reflections.md के विस्तृत रिकॉर्ड दिखाएँ", // needs-review
    "cmd.desc.browse-people":              "people.md के सभी रिकॉर्ड आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-loops":               "loops.md के सभी रिकॉर्ड आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-fragments":           "fragments.md के सभी रिकॉर्ड आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-reflections":         "reflections.md के सभी रिकॉर्ड आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-archive-people":      "आर्काइव किए गए लोगों को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-archive-loops":       "आर्काइव किए गए loops को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-archive-fragments":   "आर्काइव किए गए fragments को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-archive-reflections": "आर्काइव किए गए reflections को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-cold-people":         "तिजोरी के लोगों को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-cold-loops":          "तिजोरी के loops को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-cold-fragments":      "तिजोरी के fragments को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-cold-reflections":    "तिजोरी के reflections को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.costs":                      "आज और इस हफ्ते का Claude API लागत अनुमान दिखाएँ", // needs-review
    "cmd.desc.delete":                     "एक रिकॉर्ड स्थायी रूप से हटाएँ (delete टाइप करना ज़रूरी)", // needs-review
    "cmd.desc.diagnostics":                "सिस्टम स्वास्थ्य: मेमोरी आकार, लागत लॉग, वॉइस कोटा, त्रुटियाँ", // needs-review
    "cmd.desc.security":                   "हालिया लॉगिन इतिहास दिखाएँ (स्थान, डिवाइस, तरीका)", // needs-review
    "cmd.desc.edit":                       "कोई रिकॉर्ड सीधे संपादित करें (फ़ज़ी सर्च)", // needs-review
    "cmd.desc.export":                     "सभी मेमोरी फ़ाइलों का एन्क्रिप्टेड बैकअप डाउनलोड करें", // needs-review
    "cmd.desc.export-plain":               "सभी मेमोरी फ़ाइलों का plain-text zip डाउनलोड करें (एन्क्रिप्टेड नहीं)", // needs-review
    "cmd.desc.help":                       "उपलब्ध commands दिखाएँ", // needs-review
    "cmd.desc.import":                     "एन्क्रिप्टेड बैकअप या plain-text zip से मेमोरी फ़ाइलें रिस्टोर करें", // needs-review
    "cmd.desc.journal":                    "reflections.md में एक जर्नल एंट्री पॉलिश करके सेव करें", // needs-review
    "cmd.desc.journal-flush":              "60 दिन से पुरानी जर्नल एंट्रियाँ आर्काइव में ले जाएँ (संख्या जोड़कर बदलें)", // needs-review
    "cmd.desc.memory-game":                "लोगों की मेमोरी क्विज़ शुरू करें", // needs-review
    "cmd.desc.mnemonic":                   "[नाम] से बनाएँ · [नाम: आपका टेक्स्ट] से अपना सेव करें", // needs-review
    "cmd.desc.l":                          "ऐप को तुरंत लॉक करें", // needs-review
    "cmd.desc.r":                          "बातचीत इतिहास हटाएँ (chat स्क्रॉल रहता है · मेमोरी फ़ाइलें लोड रहती हैं)", // needs-review
    "cmd.desc.recall":                     "तिजोरी हेडिंग ब्राउज़ करें · खोज शब्द के साथ ¢ लागत", // needs-review
    "cmd.desc.references":                 "किसी नाम या विषय का उल्लेख करने वाले सभी रिकॉर्ड खोजें", // needs-review
    "cmd.desc.import-contacts":             ".vcf (vCard) या .csv फ़ाइल से संपर्क इंपोर्ट करें — people.md में रिकॉर्ड बनाता है", // needs-review
    "cmd.desc.reset":                      "सभी मेमोरी फ़ाइलें खाली टेम्पलेट पर रीसेट करें (Access Key ज़रूरी)", // needs-review
    "cmd.desc.transfer":                   "इस बातचीत को अपने दूसरे डिवाइस पर भेजें (12 घंटे तक उपलब्ध रहती है)", // needs-review
    "transfer.sent":                       "📲 भेज दिया गया। इसे पाने के लिए अपने दूसरे डिवाइस पर WhosWhoZoo खोलें (12 घंटे तक सुरक्षित)।", // needs-review
    "transfer.nothing":                    "ट्रांसफ़र करने के लिए अभी कुछ नहीं है — यह बातचीत खाली है।", // needs-review
    "transfer.too-large":                  "यह बातचीत ट्रांसफ़र करने के लिए बहुत लंबी है। नई शुरुआत (/r) के बाद फिर कोशिश करें।", // needs-review
    "transfer.failed":                     "बातचीत भेजी नहीं जा सकी — अपना कनेक्शन जाँचें और फिर कोशिश करें।", // needs-review
    "transfer.photo-note":                 "📷 फ़ोटो दूसरे डिवाइस पर संलग्न है", // needs-review
    "transfer.card":                       "📲 आपके {device} से बातचीत · {age}", // needs-review
    "transfer.from.computer":              "कंप्यूटर", // needs-review
    "transfer.from.phone":                 "फ़ोन", // needs-review
    "transfer.from.tablet":                "टैबलेट", // needs-review
    "transfer.open":                       "खोलें", // needs-review
    "transfer.not-now":                    "अभी नहीं", // needs-review
    "transfer.continued":                  "आपके {device} से जारी बातचीत · {age} भेजी गई", // needs-review
    "transfer.gone":                       "वह बातचीत अब इंतज़ार में नहीं है — वह कहीं और खोली जा चुकी है या उसकी समय-सीमा खत्म हो गई।", // needs-review
    "transfer.open-failed":                "बातचीत नहीं खुल सकी — अपना कनेक्शन जाँचें और “खोलें” पर फिर से टैप करें।", // needs-review
    "transfer.age.now":                    "अभी-अभी", // needs-review
    "transfer.age.min":                    "{n} मिनट पहले", // needs-review
    "transfer.age.h":                      "{n} घंटे पहले", // needs-review
    "tooltip.apikey-save":     "केवल लिखने के लिए — एक बार सेव होने पर वैल्यू वापस नहीं पढ़ी जा सकती", // needs-review
    "tooltip.apikey-clear":    "आपकी सेव की गई key हटाता है और इंस्टॉलेशन के दौरान सेट key पर वापस जाता है", // needs-review
    "tooltip.deep-badge":      "तिजोरी — ब्राउज़ करने के लिए टैप करें", // needs-review
    "tooltip.cls-btn":         "टैप: chat साफ करें (/cls) · लंबा दबाएँ: नई शुरुआत (/r)", // needs-review
    "tooltip.copy-chat":       "बातचीत कॉपी करें", // needs-review
    "tooltip.model-btn":       "मॉडल बदलने के लिए टैप करें", // needs-review
    "tooltip.archive-btn":     "chat और खोज में आर्काइव फ़ाइलें शामिल करने के लिए टैप करें", // needs-review
    "archive.label.off":       "📦 आर्काइव: बंद", // needs-review
    "archive.label.on":        "📦 आर्काइव: चालू", // needs-review
    "archive.tip.off":         "आर्काइव बंद — केवल सक्रिय मेमोरी। पुराने रिकॉर्ड शामिल करने के लिए टैप करें।", // needs-review
    "archive.tip.on":          "आर्काइव चालू — पुराने रिकॉर्ड शामिल हैं। हर संदेश थोड़ा महँगा होगा। बंद करने के लिए टैप करें।", // needs-review
    "header.context-reset":    "↺ नई शुरुआत", // needs-review
    "tooltip.vault-clear":     "संदर्भ से तिजोरी रिकॉर्ड हटाएँ", // needs-review
    "tooltip.attach-btn":      "फ़ाइल अटैच करें", // needs-review
    "tooltip.conv-btn":        "बातचीत मोड", // needs-review
    "tooltip.conv-reset-ctx":  "नई बातचीत शुरू करें — मेमोरी लोड रहती है", // needs-review
    "tooltip.conv-voice":      "आवाज़ें बदलने के लिए टैप करें", // needs-review
    "tooltip.conv-archive":    "chat में आर्काइव फ़ाइलें शामिल करने के लिए टैप करें", // needs-review
    "tooltip.conv-transfer":   "इस बातचीत को अपने दूसरे डिवाइस पर भेजें", // needs-review
    "tooltip.conv-mute":       "माइक्रोफ़ोन म्यूट करें", // needs-review
    "tooltip.find-prev":       "पिछला मिलान", // needs-review
    "tooltip.find-next":       "अगला मिलान", // needs-review
    "tooltip.photo-prev":      "पिछली फ़ोटो", // needs-review
    "tooltip.photo-next":      "अगली फ़ोटो", // needs-review
    "tooltip.conv-discard":    "आखिरी हिस्सा हटाएँ", // needs-review
    "tooltip.conv-finish":     "जर्नलिंग समाप्त करें", // needs-review
    "conv.discard":            "↺ हटाएँ", // needs-review
    "conv.finish":             "✓ समाप्त", // needs-review
    "conv.exit":               "✕ बाहर", // needs-review
    "conv.recording-journal":  "जर्नल रिकॉर्ड हो रहा है", // needs-review
    "conv.keep-going":         "जारी रखें", // needs-review
    "conv.exit-anyway":        "फिर भी बाहर जाएँ", // needs-review
    "conv.label.idle":         "बात के लिए टैप करें · जर्नल के लिए दबाए रखें", // needs-review
    "conv.label.listening":    "सुन रहा हूँ...", // needs-review
    "conv.label.starting":     "शुरू हो रहा है...", // needs-review
    "conv.label.recording":    "रिकॉर्ड हो रहा है...", // needs-review
    "conv.label.thinking":     "सोच रहा हूँ...", // needs-review
    "conv.label.speaking":     "रोकने के लिए ऑर्ब टैप करें", // needs-review
    "conv.label.hold-to-record":  "रिकॉर्ड करने के लिए ऑर्ब दबाए रखें · Finish टैप करें", // needs-review
    "conv.label.chunks-ready":    "और के लिए दबाएँ · हिस्सा चुनने के लिए टैप · संपादन के लिए फिर टैप", // needs-review
    "conv.label.paused":          "बात के लिए ऑर्ब टैप करें  •  जर्नल के लिए दबाए रखें", // needs-review
    "conv.label.muted":           "म्यूट  •  ↺ हटाने के लिए", // needs-review
    "conv.label.muted-listening":  "म्यूट — सुनने के लिए 🎤 दबाएँ", // needs-review
    "conv.transcript.muted-not-sent": "म्यूट — भेजा नहीं गया", // needs-review
    "conv.tap-to-hear":           "🔊 जवाब सुनने के लिए टैप करें", // needs-review
    "conv.label.captured":        "भेजने के लिए ऑर्ब टैप करें  •  ↺ हटाएँ", // needs-review
    "conv.label.discarded":       "हटाया गया", // needs-review
    "conv.exit-msg-default":      "जर्नल छोड़ें? आपकी डिक्टेशन खो जाएगी।", // needs-review
    "conv.exit-msg-one":          "जर्नल छोड़ें? आपका 1 रिकॉर्ड किया हिस्सा खो जाएगा।", // needs-review
    "conv.exit-msg-many":         "जर्नल छोड़ें? आपके {n} रिकॉर्ड किए हिस्से खो जाएँगे।", // needs-review
    "conv.chunks-resume-one":     "1 हिस्सा · और के लिए दबाएँ", // needs-review
    "conv.chunks-resume-many":    "{n} हिस्से · और के लिए दबाएँ", // needs-review
    "tooltip.modal-close":     "बंद करें", // needs-review
    "tooltip.voice-unsupported":"इस ब्राउज़र में वॉयस समर्थित नहीं है", // needs-review
    "tooltip.sort-name":       "नाम के अनुसार क्रमबद्ध करें", // needs-review
    "tooltip.sort-size":       "आकार के अनुसार क्रमबद्ध करें", // needs-review
    "tooltip.cache-hit":       "आपकी मेमोरी पहले से लोड थी, इसलिए यह जवाब लगभग 90% सस्ता पड़ा", // needs-review
    "tooltip.cache-miss":      "इस सत्र का पहला जवाब — आपकी मेमोरी लोड हुई, इसलिए अगले जवाब बहुत सस्ते होंगे", // needs-review
    "tooltip.dismiss":         "खारिज करें", // needs-review
    "update.ready":            "नया वर्शन तैयार है। रिफ़्रेश करने पर नई चैट शुरू होगी; आपके नोट्स सुरक्षित हैं।", // needs-review
    "update.btn":              "रिफ़्रेश करें", // needs-review
    "update.attached":         "पहले अटैचमेंट भेजें या हटाएँ।", // needs-review
    "install.banner":          "तेज़ पहुंच के लिए WhosWhoZoo को अपनी होम स्क्रीन पर जोड़ें।", // needs-review
    "install.btn":             "इंस्टॉल करें", // needs-review
    "install.ios-steps":       "इंस्टॉल करने के लिए: शेयर टैप करें, फिर “होम स्क्रीन पर जोड़ें”।", // needs-review
    "tooltip.audit-ignore":    "भविष्य के ऑडिट में नहीं दिखेगा।", // needs-review
    "tooltip.skip-suggest":    "फिर कभी न सुझाएँ", // needs-review
    "tooltip.delete-chunk":    "यह हिस्सा हटाएँ", // needs-review
    "tooltip.remove":          "हटाएँ", // needs-review
    "tooltip.photo-delete":    "फ़ोटो हटाएँ", // needs-review
    "tooltip.photo-chip":      "{name} की फ़ोटो देखें", // needs-review
    "tooltip.show-passphrase": "फ्रेज़ दिखाएँ", // needs-review
    "tooltip.stop-btn":        "जनरेशन रोकें", // needs-review
    "tooltip.send":            "भेजें", // needs-review
    "tooltip.model-sonnet":    "गहन — ज़्यादा समझदार और सावधान जवाब (Claude Sonnet)। प्रति संदेश लगभग 5× खर्च। तेज़ के लिए टैप करें।", // needs-review
    "tooltip.model-haiku":       "तेज़ — तेज़ और किफ़ायती (Claude Haiku)। रोज़मर्रा के सवालों के लिए बेस्ट। कठिन सवालों के लिए गहन पर टैप करें।", // needs-review
    "tooltip.badge-memory-only": "{pct} भरा — Claude एक संदेश में जितना पढ़ सकता है, उसका {pct} आपकी मेमोरी लेती है", // needs-review
    "tooltip.badge-breakdown":   "{pct} भरा — Claude एक संदेश में जितना पढ़ सकता है, उसमें: {parts}", // needs-review
    "tooltip.badge-part-memory": "मेमोरी {n}%", // needs-review
    "tooltip.badge-part-vault":  "तिजोरी रिकॉर्ड {n}%", // needs-review
    "tooltip.badge-part-history":"यह चैट {n}%", // needs-review
    "tooltip.conv-ctx-suffix":   " — जवाब धीमे या अधूरे लगें तो ↺ नई शुरुआत दबाएँ", // needs-review

    // ---- Daily brief (open loops at session start) ----
    "brief.header":              "📋 खुले काम — {summary}", // needs-review
    "brief.part-overdue":        "{n} देरी से", // needs-review
    "brief.part-due-today":      "{n} आज के लिए", // needs-review
    "brief.part-due-week":       "{n} इस हफ्ते के लिए", // needs-review
    "brief.part-open-tasks":     "{n} खुले कार्यों के साथ", // needs-review
    "brief.part-new":            "{n} खुला", // needs-review
    "brief.badge-overdue":       "⚠ देर हो गई ({date})", // needs-review
    "brief.badge-due-today":     "• आज देय", // needs-review
    "brief.badge-due-date":      "• {date} को देय", // needs-review
    "brief.badge-open-tasks":    "• खुले कार्य", // needs-review
    "brief.badge-new":           "• खुला", // needs-review
    "brief.toast-load-failed":   "काम लोड नहीं हो पाया", // needs-review
    "brief.toast-open-failed":   "काम नहीं खुल पाया", // needs-review
    "brief.hint":                "खोलने के लिए टैप करें · या कहें \"मेरी [नाम] टास्क बंद करो\"", // needs-review
    "since.title":               "पिछली बार से", // needs-review
    "since.view":                "देखें", // needs-review
    "since.history":             "इतिहास", // needs-review
    "since.hide":                "छिपाएँ", // needs-review
    "since.tidy":                "व्यवस्थित करें", // needs-review
    "since.more":                "और जानें", // needs-review
    "everyday.journal-restore-one": "{n} मिनट पहले का एक जर्नल सत्र बीच में रुक गया था। क्या उसे वापस लाएँ?", // needs-review
    "everyday.journal-restore-many": "{n} मिनट पहले का एक जर्नल सत्र बीच में रुक गया था। क्या उसे वापस लाएँ?", // needs-review
    "everyday.journal-restore-btn": "सत्र वापस लाएँ", // needs-review
    "everyday.journal-discard-btn": "हटाएँ", // needs-review
    "everyday.journal-restored": "जर्नल सत्र वापस आ गया — जारी रखने के लिए बातचीत मोड खोलें।", // needs-review
    "everyday.lock-write-cancelled": "निष्क्रियता लॉक की वजह से एक बाकी मेमोरी अपडेट रद्द हो गया। अनलॉक करने के बाद फिर से पूछें।", // needs-review
    "everyday.signout-confirm": "WhosWhoZoo से साइन आउट करें?", // needs-review
    "everyday.cp-updating": "अपडेट हो रहा है…", // needs-review
    "everyday.bio-offer": "फिंगरप्रिंट अनलॉक चालू करें, ताकि अगली बार फ्रेज़ टाइप किए बिना साइन इन कर सकें।", // needs-review
    "everyday.bio-enable": "फिंगरप्रिंट चालू करें", // needs-review
    "everyday.bio-skip": "अभी नहीं", // needs-review
    "everyday.loading-starting": "शुरू हो रहा है...", // needs-review
    "everyday.loading": "लोड हो रहा है...", // needs-review
    "everyday.loading-ready": "तैयार।", // needs-review
    "everyday.loading-expired": "सत्र समाप्त हो गया। फिर से साइन इन करने के लिए टैप करें।", // needs-review
    "everyday.loading-failed": "मेमोरी लोड नहीं हो सकी: {error}। फिर से कोशिश करने के लिए टैप करें।", // needs-review
    "everyday.history-recent": "हाल ही के", // needs-review
    "everyday.conflict-reload": "रिकॉर्ड फिर से लोड करें", // needs-review
    "everyday.conflict-dismiss": "बंद करें", // needs-review
    "everyday.context-reset-btn": "रीसेट (/r)", // needs-review
    "everyday.context-warning": "{n} आदान-प्रदान हो चुके हैं · नई शुरुआत से जवाब सस्ते और तेज़ होंगे।", // needs-review
    "everyday.divider-label": "✓ नई शुरुआत", // needs-review
    "everyday.divider-text": "Claude सिर्फ़ इसके नीचे वाले संदेश देखता है।", // needs-review
    "everyday.welcome-title": "आपके ज़ू में कौन-कौन है?", // needs-review
    "everyday.welcome-sub": "मुझे अपनी ज़िंदगी के लोगों के बारे में बताइए — फिर उनके बारे में कुछ भी पूछिए।", // needs-review
    "everyday.welcome-starter-1": "मैं अभी [नाम] से [जगह] पर मिला/मिली, वे [कंपनी] में काम करते हैं", // needs-review
    "everyday.welcome-starter-2": "एक फ़्रैगमेंट जोड़ें: [याद रखने लायक कोई छोटी बात]", // needs-review
    "everyday.welcome-starter-3": "मैं [नाम] के बारे में क्या जानता/जानती हूँ?", // needs-review
    "everyday.preview-new": "नया रिकॉर्ड → {file}", // needs-review
    "everyday.preview-add": "इसमें जोड़ें → {file} › {section}", // needs-review
    "everyday.preview-reopen": "काम फिर से खोलें → {file}", // needs-review
    "everyday.preview-update": "अपडेट → {file} › {section}", // needs-review
    "everyday.preview-photo": "फ़ोटो जोड़ें → {name}", // needs-review
    "everyday.preview-count": "{n} में से {i}", // needs-review
    "everyday.preview-photo-unavailable": "फ़ोटो का प्रीव्यू उपलब्ध नहीं है।", // needs-review
    "everyday.view-record": "रिकॉर्ड देखें →", // needs-review
    "everyday.open-record-failed": "रिकॉर्ड नहीं खुल सका।", // needs-review
    "everyday.unknown-write-action": "⚠ सेव करने का अनजान एक्शन \"{action}\" — कुछ भी सेव नहीं हुआ। फिर से पूछें।", // needs-review
    "everyday.open-loop": "मौजूदा काम खोलें →", // needs-review
    "everyday.load-failed": "सामग्री लोड नहीं हो सकी।", // needs-review
    "everyday.deleted": "हटाया गया: {file} से \"{section}\"।", // needs-review
    "everyday.delete-failed": "हटाना नहीं हो सका: {error}", // needs-review
    "everyday.photo-r2-failed": "फ़ोटो का रेफ़रेंस हटा दिया गया, पर सेव की गई तस्वीर नहीं हट सकी ({error})। साफ़ करने के लिए /audit deep चलाएँ।", // needs-review
    "everyday.photo-not-image": "कृपया एक इमेज फ़ाइल चुनें।", // needs-review
    "everyday.photo-heic": "HEIC फ़ोटो सपोर्ट नहीं की जातीं — JPEG में दोबारा लें या पहले बदल लें।", // needs-review
    "everyday.photo-too-large": "फ़ोटो बहुत बड़ी है — अधिकतम 10 MB।", // needs-review
    "everyday.photo-ref-failed": "फ़ोटो का रेफ़रेंस सेव नहीं हो सका: {error}", // needs-review
    "everyday.photo-attach-failed": "फ़ोटो नहीं जुड़ सकी: {error}", // needs-review
    "everyday.saving": "सेव हो रहा है...", // needs-review
    "everyday.reload-failed": "फिर से लोड नहीं हो सका।", // needs-review
    "everyday.reload-failed-detail": "फिर से लोड नहीं हो सका: {error}", // needs-review
    "everyday.saved": "\"{title}\" सेव हो गया।", // needs-review
    "everyday.still-there": "अभी भी हैं? देख रहा हूँ...", // needs-review
    "everyday.transcribing": "टेक्स्ट में बदल रहा है…", // needs-review
    "everyday.saving-journal": "जर्नल सेव हो रहा है...", // needs-review
    "everyday.exporting": "एक्सपोर्ट हो रहा है…", // needs-review
    "everyday.export-done": "बैकअप एक्सपोर्ट हो गया: {file}\n⚠ अपना पासवर्ड सुरक्षित रखें — खो जाने पर उसे वापस पाने का कोई तरीका नहीं है।", // needs-review
    "everyday.verifying": "जाँच हो रही है…", // needs-review
    "everyday.verify-failed": "जाँच नहीं हो सकी: {error}", // needs-review
    "everyday.decrypting": "डिक्रिप्ट हो रहा है…", // needs-review
    "everyday.zip-building": "zip बन रहा है…", // needs-review
    "everyday.zip-done": "एक्सपोर्ट हो गया: {file}\nइसमें बिना एन्क्रिप्शन वाली 12 सादे टेक्स्ट .md फ़ाइलें हैं — इस फ़ाइल को सुरक्षित जगह रखें।", // needs-review
    "everyday.zip-failed": "एक्सपोर्ट नहीं हो सका: {error}", // needs-review
    "everyday.importing": "इंपोर्ट हो रहा है…", // needs-review
    "everyday.import-done": "इंपोर्ट पूरा — {n} फ़ाइलें वापस आईं{photos}।\nआपकी मेमोरी फिर से लोड हो रही है…", // needs-review
    "everyday.resetting": "रीसेट हो रहा है…", // needs-review
    "everyday.reset-done": "मेमोरी रीसेट हो गई। फिर से लोड हो रही है…", // needs-review
    "everyday.hide-passphrase": "फ्रेज़ छिपाएँ", // needs-review
    "everyday.polish-failed": "एंट्री पॉलिश नहीं हो सकी: {error}", // needs-review
    "everyday.journal-not-saved": "जर्नल एंट्री सेव नहीं हुई — Claude ने सेव करने का प्रस्ताव नहीं बनाया। नई एंट्री शुरू करने के लिए /journal आज़माएँ, या चैट में और जानकारी लिखकर उसे सेव करने को कहें।", // needs-review
    "everyday.hint-archive": "📦 आर्काइव में खोजें?", // needs-review
    "everyday.hint-cold": "🔐 तिजोरी में खोजें?", // needs-review
    "everyday.write-cut-off": "⚠ एक मेमोरी अपडेट का प्रस्ताव आया, पर जवाब पढ़े जाने से पहले ही कट गया। कुछ भी सेव नहीं हुआ। फिर से पूछें।", // needs-review
    "everyday.write-parse-skipped": "⚠ {total} में से {n} प्रस्तावित अपडेट पढ़े नहीं जा सके और छोड़ दिए गए।", // needs-review
    "everyday.settings-advanced": "एडवांस्ड", // needs-review
    "everyday.settings-api-keys": "API Keys", // needs-review
    "everyday.opt-1min": "1 मिनट", // needs-review
    "everyday.opt-5min": "5 मिनट", // needs-review
    "everyday.opt-15min": "15 मिनट", // needs-review
    "everyday.opt-30min": "30 मिनट", // needs-review
    "everyday.opt-1hour": "1 घंटा", // needs-review
    "everyday.opt-cap-1": "$1/दिन", // needs-review
    "everyday.opt-cap-2": "$2/दिन", // needs-review
    "everyday.opt-cap-5": "$5/दिन", // needs-review
    "everyday.opt-cap-10": "$10/दिन", // needs-review
    "everyday.md-reference": "Markdown गाइड →", // needs-review
    "everyday.close-loop": "✓ काम बंद करें", // needs-review
    "everyday.reopen": "↩ फिर से खोलें", // needs-review
    "everyday.closing": "बंद हो रहा है…", // needs-review
    "everyday.reopening": "फिर से खुल रहा है…", // needs-review
    "everyday.delete-type-html": "पुष्टि के लिए <strong>delete</strong> टाइप करें", // needs-review
    "everyday.delete-title-ph": "पुष्टि के लिए \"{section}\" टाइप करें", // needs-review
    "everyday.delete-type-title-html": "पुष्टि के लिए <strong>{section}</strong> टाइप करें", // needs-review
    "everyday.zip-desc-html": "सभी 12 मेमोरी फ़ाइलें अलग-अलग <strong>.md</strong> फ़ाइलों के रूप में एक <strong>.zip</strong> में डाउनलोड होती हैं। ये सादा टेक्स्ट हैं — किसी भी टेक्स्ट एडिटर में पढ़ी जा सकती हैं।", // needs-review
    "everyday.zip-warning-html": "⚠ यह फ़ाइल <strong>एन्क्रिप्टेड नहीं है</strong>। जिसके हाथ यह लगेगी, वह आपकी पूरी मेमोरी पढ़ सकता है। इसे असुरक्षित जगह पर न रखें।", // needs-review
    "everyday.zip-type-html": "यह समझ लिया है, इसकी पुष्टि के लिए <strong>unencrypted</strong> टाइप करें।", // needs-review
    "everyday.include-photos": "फ़ोटो शामिल करें", // needs-review
    "everyday.reset-warning-html": "⚠ इससे सभी 12 मेमोरी फ़ाइलें हमेशा के लिए मिट जाएँगी और उनकी जगह खाली टेम्पलेट आ जाएँगे। <strong>इसे वापस नहीं किया जा सकता।</strong> कुछ भी बचाना हो तो पहले बैकअप एक्सपोर्ट करें।", // needs-review
    "everyday.reset-access-key-html": "Access Key <span class=\"settings-label-hint\">(इंस्टॉलेशन के समय मिली)</span>", // needs-review
    "everyday.reset-access-ph": "अपनी Access Key पेस्ट करें", // needs-review
    "everyday.reset-type-html": "पुष्टि के लिए <strong>reset</strong> टाइप करें", // needs-review
    "everyday.reset-name-html": "इस सिस्टम का नया नाम <span class=\"settings-label-hint\">(वैकल्पिक — मौजूदा नाम रखने के लिए खाली छोड़ें)</span>", // needs-review
    "everyday.export-desc-html": "सभी 12 मेमोरी फ़ाइलें एन्क्रिप्ट होकर एक <strong>.whoszoo</strong> फ़ाइल के रूप में डाउनलोड होंगी। अपना पासवर्ड सुरक्षित रखें — खो जाने पर उसे वापस पाने का कोई तरीका नहीं है।", // needs-review
    "everyday.export-photos-hint": "छोटी फ़ाइल के लिए इसे अनचेक करें — आपकी फ़ोटो आपके ऐप में सुरक्षित रहती हैं।", // needs-review
    "everyday.import-warning": "⚠ इससे आपकी मौजूदा मेमोरी फ़ाइलें हमेशा के लिए बदल जाएँगी। इसे वापस नहीं किया जा सकता।", // needs-review
    "everyday.import-type-html": "पुष्टि के लिए <strong>overwrite</strong> टाइप करें", // needs-review
    "everyday.import-confirm-ph": "पुष्टि के लिए \"overwrite\" टाइप करें", // needs-review
    "everyday.delete-warn-archive": "⚠ आर्काइव किया गया रिकॉर्ड — हटाने के बाद वापस नहीं लाया जा सकता", // needs-review
    "everyday.delete-warn-cold": "⚠ तिजोरी रिकॉर्ड — हटाने के बाद वापस नहीं लाया जा सकता", // needs-review
    "everyday.loop-closed": "काम बंद हो गया ✓", // needs-review
    "everyday.loop-reopened": "काम फिर से खुल गया", // needs-review
    "tidy.archive-ignored-title": "आर्काइव में अनदेखे", // needs-review
    "tidy.deep-ignored-title": "तिजोरी में अनदेखे", // needs-review
    "tidy.audit-ignored-title": "ऑडिट में अनदेखे", // needs-review
    "tidy.archive-ignored-empty": "अभी तक कुछ नहीं हटाया गया। /archive-review चलाएँ और किसी भी सुझाव पर छोड़ें दबाकर उसे यहाँ जोड़ें।", // needs-review
    "tidy.deep-ignored-empty": "अभी तक कुछ नहीं हटाया गया। /deep-review चलाएँ और किसी भी सुझाव पर छोड़ें दबाकर उसे यहाँ जोड़ें।", // needs-review
    "tidy.audit-ignored-empty": "अभी तक कुछ नहीं हटाया गया। /audit चलाएँ, फिर किसी भी नतीजे पर अनदेखा करें दबाकर उसे यहाँ जोड़ें।", // needs-review
    "tidy.ignored-count-one": "{title} (1 प्रविष्टि)", // needs-review
    "tidy.ignored-count-many": "{title} ({n} प्रविष्टियाँ)", // needs-review
    "tidy.auto-pruned": " · {n} बेकार प्रविष्टियाँ अपने-आप हटाई गईं", // needs-review
    "tidy.ignored-load-failed": "अनदेखी सूची लोड नहीं हो सकी: {error}", // needs-review
    "tidy.unignore": "फिर से दिखाएँ", // needs-review
    "tidy.removed": "हटा दिया", // needs-review
    "tidy.unignore-failed": "फिर से दिखाया नहीं जा सका: {error}", // needs-review
    "tidy.prune-ghosts": "बेकार प्रविष्टियाँ हटाएँ", // needs-review
    "tidy.pruned-kept": "{n} बेकार प्रविष्टियाँ हटाई गईं · {kept} बाकी हैं।", // needs-review
    "tidy.pruned": "{n} बेकार प्रविष्टियाँ हटाई गईं।", // needs-review
    "tidy.prune-failed": "हटाना नहीं हो सका: {error}", // needs-review
    "tidy.analyzing": "{label} का विश्लेषण हो रहा है...", // needs-review
    "tidy.analyzing-cold": "{label} में तिजोरी के लिए रिकॉर्ड खोजे जा रहे हैं...", // needs-review
    "tidy.label-all-files": "सभी मेमोरी फ़ाइलें", // needs-review
    "tidy.label-all-archive": "सभी आर्काइव फ़ाइलें", // needs-review
    "tidy.label-deep": "गहराई से", // needs-review
    "tidy.no-archive-candidates": "आर्काइव करने लायक कोई रिकॉर्ड नहीं मिला।", // needs-review
    "tidy.review-running": "यह समीक्षा अभी चल रही है। पूरी होने पर नतीजे यहीं दिखेंगे।", // needs-review
    "tidy.no-cold-candidates": "तिजोरी के लायक कोई रिकॉर्ड नहीं मिला।", // needs-review
    "tidy.archive-review-failed": "आर्काइव समीक्षा नहीं हो सकी: {error}", // needs-review
    "tidy.deep-review-failed": "तिजोरी समीक्षा नहीं हो सकी: {error}", // needs-review
    "tidy.candidates-found-one": "1 सुझाव मिला — चुनने से पहले नीचे तक सब देख लें", // needs-review
    "tidy.candidates-found-many": "{n} सुझाव मिले — चुनने से पहले नीचे तक सब देख लें", // needs-review
    "tidy.candidates-left-one": "1 सुझाव — चुनने से पहले नीचे तक सब देख लें", // needs-review
    "tidy.candidates-left-many": "{n} सुझाव — चुनने से पहले नीचे तक सब देख लें", // needs-review
    "tidy.select-all": "{file} — सभी {n} चुनें", // needs-review
    "tidy.view": "देखें", // needs-review
    "tidy.hide": "छिपाएँ", // needs-review
    "tidy.skip": "छोड़ें", // needs-review
    "tidy.loading": "लोड हो रहा है...", // needs-review
    "tidy.archiving-one": "1 आइटम आर्काइव हो रहा है...", // needs-review
    "tidy.archiving-many": "{n} आइटम आर्काइव हो रहे हैं...", // needs-review
    "tidy.archived-list": "आर्काइव हुए: {list}", // needs-review
    "tidy.failed-list": "⚠ नहीं हो सके: {list}", // needs-review
    "tidy.archive-failed": "आर्काइव नहीं हो सका: {error}", // needs-review
    "tidy.moving-cold-one": "1 आइटम तिजोरी में भेजा जा रहा है...", // needs-review
    "tidy.moving-cold-many": "{n} आइटम तिजोरी में भेजे जा रहे हैं...", // needs-review
    "tidy.moved-cold-list": "तिजोरी में भेजे गए: {list}।", // needs-review
    "tidy.cold-tutorial-one": " इसे ढूँढने के लिए /recall या वापस लाने के लिए /restore चलाएँ। ऊपर का 🔐 बैज बताता है कि तिजोरी में कितने रिकॉर्ड हैं, और दबाने पर सब दिखाता है।", // needs-review
    "tidy.cold-tutorial-many": " इन्हें ढूँढने के लिए /recall या किसी को वापस लाने के लिए /restore चलाएँ। ऊपर का 🔐 बैज बताता है कि तिजोरी में कितने रिकॉर्ड हैं, और दबाने पर सब दिखाता है।", // needs-review
    "tidy.cold-move-hiccup": "⚠ {names} नहीं भेजा गया — कुछ भी बदला या खोया नहीं। यह स्टोरेज की अस्थायी गड़बड़ी है (Cloudflare KV कभी-कभी लिखने की पुष्टि में देर करता है)। /deep फिर से चलाएँ और इसे चुनें — इस बार हो जाएगा।", // needs-review
    "tidy.error-detail": " गड़बड़ी का विवरण: {detail}", // needs-review
    "tidy.cold-move-failed": "तिजोरी में नहीं भेजा जा सका: {error}", // needs-review
    "tidy.searching": "\"{query}\" खोजा जा रहा है...", // needs-review
    "tidy.searching-incl-archive": "\"{query}\" खोजा जा रहा है (आर्काइव समेत)...", // needs-review
    "tidy.searching-archived": "आर्काइव और तिजोरी में \"{query}\" खोजा जा रहा है...", // needs-review
    "tidy.searching-all-tiers": "सभी स्तरों में \"{query}\" खोजा जा रहा है...", // needs-review
    "tidy.no-archived-match": "कोई आर्काइव शीर्षक \"{query}\" से मेल नहीं खाता। सामग्री में खोजने के लिए /references {query} आज़माएँ।", // needs-review
    "tidy.no-heading": "कोई रिकॉर्ड शीर्षक \"{query}\" से मेल नहीं खाता। सामग्री में खोजने के लिए /references {query} आज़माएँ।", // needs-review
    "tidy.no-heading-archive": "कोई रिकॉर्ड शीर्षक \"{query}\" से मेल नहीं खाता। सामग्री में खोजने के लिए /references {query} · शर्तों के हिसाब से समीक्षा के लिए /archive-review fragments deep {query} आज़माएँ", // needs-review
    "tidy.no-heading-content": "कोई रिकॉर्ड शीर्षक \"{query}\" से मेल नहीं खाता। रिकॉर्ड की सामग्री में खोजने के लिए /references {query} आज़माएँ।{hint}", // needs-review
    "tidy.archive-hint": " · पुराने रिकॉर्ड शामिल करने के लिए 📦 आर्काइव चालू करें, या तिजोरी में खोजने के लिए /recall चलाएँ", // needs-review
    "tidy.fallback-note": " (कोई शीर्षक नहीं मिला — सामग्री में मिले नतीजे दिखाए जा रहे हैं)", // needs-review
    "tidy.found-restore-one": "\"{query}\" के लिए 1 नतीजा मिला। इसे सक्रिय मेमोरी में वापस लाने के लिए दबाएँ:", // needs-review
    "tidy.found-restore-many": "\"{query}\" के लिए {n} नतीजे मिले। किसी एक को सक्रिय मेमोरी में वापस लाने के लिए दबाएँ:", // needs-review
    "tidy.found-archive-one": "\"{query}\" के लिए 1 नतीजा मिला{note}। आर्काइव करने के लिए इसे दबाएँ:", // needs-review
    "tidy.found-archive-many": "\"{query}\" के लिए {n} नतीजे मिले{note}। आर्काइव करने के लिए किसी एक को दबाएँ:", // needs-review
    "tidy.found-cold-one": "\"{query}\" के लिए 1 नतीजा मिला। तिजोरी में भेजने के लिए इसे दबाएँ:", // needs-review
    "tidy.found-cold-many": "\"{query}\" के लिए {n} नतीजे मिले। तिजोरी में भेजने के लिए किसी एक को दबाएँ:", // needs-review
    "tidy.found-compact": "\"{query}\" के लिए {n} नतीजे मिले{note}। कॉम्पैक्ट करने के लिए किसी एक को दबाएँ:", // needs-review
    "tidy.found-edit": "\"{query}\" के लिए {n} नतीजे मिले{note}। बदलने के लिए किसी एक को दबाएँ:", // needs-review
    "tidy.found-delete": "\"{query}\" के लिए {n} नतीजे मिले{note}। हटाने के लिए किसी एक को दबाएँ:", // needs-review
    "tidy.tier-active": "सक्रिय", // needs-review
    "tidy.tier-archive": "आर्काइव", // needs-review
    "tidy.tier-cold": "तिजोरी", // needs-review
    "tidy.tier-cold-storage": "तिजोरी", // needs-review
    "tidy.restore-to-file": "{file} में वापस लाएँ?", // needs-review
    "tidy.restore": "वापस लाएँ", // needs-review
    "tidy.from-cold": "तिजोरी", // needs-review
    "tidy.from-archive": "आर्काइव", // needs-review
    "tidy.restored-from": "\"{section}\" को {from} से वापस लाया गया → {to}। अब यह आपकी सक्रिय मेमोरी में है और हर चैट में शामिल होगा।", // needs-review
    "tidy.restore-failed": "वापस नहीं लाया जा सका: {error}", // needs-review
    "tidy.unknown-error": "अज्ञात गड़बड़ी", // needs-review
    "tidy.search-failed": "खोज नहीं हो सकी: {error}", // needs-review
    "tidy.move-to-file": "{file} में ले जाएँ?", // needs-review
    "tidy.archive-btn": "आर्काइव करें", // needs-review
    "tidy.archived-from": "\"{section}\" को {file} से आर्काइव किया गया।", // needs-review
    "tidy.move-to-cold-q": "तिजोरी में भेजें?", // needs-review
    "tidy.move-to-cold-btn": "तिजोरी में भेजें", // needs-review
    "tidy.moved-to-cold": "\"{section}\" को तिजोरी में भेजा गया।{tutorial}", // needs-review
    "tidy.move-failed": "भेजा नहीं जा सका: {error}", // needs-review
    "tidy.searching-refs": "सभी रिकॉर्ड में \"{query}\" के ज़िक्र खोजे जा रहे हैं...", // needs-review
    "tidy.searching-refs-archive": "सभी रिकॉर्ड में \"{query}\" के ज़िक्र खोजे जा रहे हैं (आर्काइव समेत)...", // needs-review
    "tidy.no-mentions": "किसी रिकॉर्ड में \"{query}\" का ज़िक्र नहीं है।{hint}", // needs-review
    "tidy.found-mentions-one": "1 रिकॉर्ड में \"{query}\" का ज़िक्र मिला:", // needs-review
    "tidy.found-mentions-many": "{n} रिकॉर्ड में \"{query}\" का ज़िक्र मिला:", // needs-review
    "tidy.browsing": "{tier} › {file} देखा जा रहा है…", // needs-review
    "tidy.browse-empty": "{tier} › {file} खाली है।", // needs-review
    "tidy.browse-count-one": "{tier} › {file} — 1 रिकॉर्ड", // needs-review
    "tidy.browse-count-many": "{tier} › {file} — {n} रिकॉर्ड", // needs-review
    "tidy.browse-failed": "देखा नहीं जा सका: {error}", // needs-review
    "tidy.could-not-load-record": "रिकॉर्ड लोड नहीं हो सका।", // needs-review
    "tidy.load-failed": "लोड नहीं हो सका: {error}", // needs-review
    "tidy.restore-q": "\"{section}\" को {file} में वापस लाएँ?", // needs-review
    "tidy.to-active": "→ सक्रिय", // needs-review
    "tidy.to-archive": "→ आर्काइव", // needs-review
    "tidy.to-cold": "→ तिजोरी", // needs-review
    "tidy.restored-to-active-arrow": "\"{section}\" वापस लाया गया → सक्रिय मेमोरी।", // needs-review
    "tidy.restored-to-archive-arrow": "\"{section}\" वापस लाया गया → आर्काइव।", // needs-review
    "tidy.col-name": "नाम", // needs-review
    "tidy.col-size": "आकार", // needs-review
    "tidy.browse-usage": "इस्तेमाल: /browse [archive|cold] <people|loops|fragments|reflections>\n\nउदाहरण: /browse people · /browse archive loops · /browse cold fragments\n\nसुझाव: /browse लिखें और सूची में से चुनने के लिए ↑/↓ तीर इस्तेमाल करें।", // needs-review
    "tidy.could-not-load-content": "(रिकॉर्ड की सामग्री लोड नहीं हो सकी।)", // needs-review
    "tidy.delete": "हटाएँ", // needs-review
    "tidy.restore-to-active-opt": "सक्रिय मेमोरी में वापस लाएँ", // needs-review
    "tidy.restore-to-archive-opt": "आर्काइव में वापस लाएँ", // needs-review
    "tidy.use-in-chat": "चैट में इस्तेमाल करें", // needs-review
    "tidy.restore-missing": "वापस नहीं लाया जा सका: फ़ाइल ({file}) या हिस्सा ({section}) नहीं है", // needs-review
    "tidy.dest-active": "सक्रिय मेमोरी", // needs-review
    "tidy.dest-archive": "आर्काइव", // needs-review
    "tidy.restored-to": "\"{section}\" को {dest} में वापस लाया गया।", // needs-review
    "tidy.save-empty": "सेव नहीं हो सका: रिकॉर्ड खाली नहीं हो सकता।", // needs-review
    "tidy.saved-short": "सेव हो गया", // needs-review
    "tidy.save-failed": "सेव नहीं हो सका: {error}", // needs-review
    "tidy.loaded-from-cold": "🔐 \"{section}\" तिजोरी से लोड हुआ — जब तक आप हटाएँ नहीं दबाते, यह चैट में रहेगा।", // needs-review
    "tidy.cold-file-label": "[तिजोरी]", // needs-review
    "tidy.loading-cold": "तिजोरी लोड हो रही है...", // needs-review
    "tidy.cold-empty": "तिजोरी खाली है। रिकॉर्ड यहाँ भेजने के लिए /deep या /deep-review चलाएँ।", // needs-review
    "tidy.cold-total-one": "तिजोरी — 1 रिकॉर्ड", // needs-review
    "tidy.cold-total-many": "तिजोरी — {n} रिकॉर्ड", // needs-review
    "tidy.group-people": "लोग", // needs-review
    "tidy.group-loops": "काम", // needs-review
    "tidy.group-reflections": "विचार", // needs-review
    "tidy.group-fragments": "टुकड़े", // needs-review
    "tidy.group-count-one": "{label} — 1 रिकॉर्ड", // needs-review
    "tidy.group-count-many": "{label} — {n} रिकॉर्ड", // needs-review
    "tidy.recall-tip": "सुझाव: तिजोरी में सामग्री से खोजने के लिए /recall [नाम] लिखें", // needs-review
    "tidy.cold-browse-failed": "तिजोरी देखी नहीं जा सकी: {error}", // needs-review
    "tidy.searching-cold": "तिजोरी में \"{query}\" खोजा जा रहा है...", // needs-review
    "tidy.no-cold-match": "तिजोरी का कोई रिकॉर्ड \"{query}\" से मेल नहीं खाता। सक्रिय मेमोरी और आर्काइव में खोजने के लिए /references {query} आज़माएँ।", // needs-review
    "tidy.found-cold-records-one": "तिजोरी में \"{query}\" से मेल खाता 1 रिकॉर्ड मिला। देखने के लिए इसे दबाएँ:", // needs-review
    "tidy.found-cold-records-many": "तिजोरी में \"{query}\" से मेल खाते {n} रिकॉर्ड मिले। देखने के लिए किसी एक को दबाएँ:", // needs-review
    "tidy.cold-search-failed": "तिजोरी में खोज नहीं हो सकी: {error}", // needs-review
    "tidy.flush-none": "reflections.md में {days} दिन से पुरानी कोई डायरी प्रविष्टि नहीं मिली।", // needs-review
    "tidy.flush-moving-one": "1 प्रविष्टि archive_reflections.md में भेजी जा रही है...", // needs-review
    "tidy.flush-moving-many": "{n} प्रविष्टियाँ archive_reflections.md में भेजी जा रही हैं...", // needs-review
    "tidy.flush-archived-one": "1 प्रविष्टि archive_reflections.md में आर्काइव हुई।", // needs-review
    "tidy.flush-archived-many": "{n} प्रविष्टियाँ archive_reflections.md में आर्काइव हुईं।", // needs-review
    "tidy.flush-failed-list": "⚠ {n} नहीं हो सकीं: {list}", // needs-review
    "tidy.flush-failed": "प्रविष्टियाँ नहीं भेजी जा सकीं: {error}", // needs-review
    "tidy.flush-confirm-one": "{days} दिन से पुरानी 1 डायरी प्रविष्टि — इसे आर्काइव में भेजें?\n\nभेजी जाने वाली प्रविष्टि:\n{list}", // needs-review
    "tidy.flush-confirm-many": "{days} दिन से पुरानी {n} डायरी प्रविष्टियाँ — सबको आर्काइव में भेजें?\n\nभेजी जाने वाली प्रविष्टियाँ:\n{list}", // needs-review
    "tidy.flush-download-move": "zip डाउनलोड करें + भेजें", // needs-review
    "tidy.flush-move-n": "{n} को आर्काइव में भेजें", // needs-review
    "tidy.cancelled": "रद्द किया गया।", // needs-review
    "tidy.audit-running-quick": "{scope} पर तेज़ ऑडिट चल रहा है...", // needs-review
    "tidy.audit-failed": "ऑडिट नहीं हो सका: {error}", // needs-review
    "tidy.audit-estimate-failed": "लागत का अनुमान नहीं लग सका: {error}", // needs-review
    "tidy.audit-deep-confirm": "⚡ गहरी जाँच चलाएँ?\n\nदायरा: {scope} · {files} फ़ाइलों में {records} रिकॉर्ड\nअनुमानित लागत: {cost} (सीमा: {cap})\n\nतेज़ जाँच के नतीजों के साथ लगभग-दोहराव (Haiku से जाँचे गए) और नाम में अंतर (मुफ़्त, बिना AI) भी जोड़ता है।", // needs-review
    "tidy.audit-large": "⚠ यह बड़ा ऑडिट है। तिजोरी को /audit deep all से जाँचने से पहले, सक्रिय मेमोरी और आर्काइव साफ़ करने के लिए पहले /audit deep archived चलाने पर विचार करें।", // needs-review
    "tidy.audit-deep-cancelled": "गहरी जाँच रद्द — कोई API कॉल नहीं हुई।", // needs-review
    "tidy.audit-run-deep": "गहरी जाँच चलाएँ", // needs-review
    "tidy.audit-run-deep-estimate": "गहरी जाँच चलाएँ (लागत का अनुमान)", // needs-review
    "tidy.audit-running-deep": "{scope} पर गहरी जाँच चल रही है...", // needs-review
    "tidy.audit-deep-failed": "गहरी जाँच नहीं हो सकी: {error}", // needs-review
    "tidy.audit-last": "पिछला ऑडिट: {time}", // needs-review
    "tidy.audit-first": "इस मेमोरी का पहला ऑडिट।", // needs-review
    "tidy.audit-header-quick-one": "मेमोरी ऑडिट (तेज़ जाँच, मुफ़्त) — 1 नतीजा · दायरा: {scope}", // needs-review
    "tidy.audit-header-quick-many": "मेमोरी ऑडिट (तेज़ जाँच, मुफ़्त) — {n} नतीजे · दायरा: {scope}", // needs-review
    "tidy.audit-header-deep-one": "मेमोरी ऑडिट (गहरी जाँच) — 1 नतीजा · दायरा: {scope}", // needs-review
    "tidy.audit-header-deep-many": "मेमोरी ऑडिट (गहरी जाँच) — {n} नतीजे · दायरा: {scope}", // needs-review
    "tidy.audit-skipped": "{icon} {label} (छोड़ा गया — सिर्फ़ गहरी जाँच में)", // needs-review
    "tidy.cat.broken-characters": "बिगड़े अक्षर", // needs-review
    "tidy.cat.format-violations": "फ़ॉर्मैट की गड़बड़ियाँ", // needs-review
    "tidy.cat.date-inconsistencies": "तारीखों में अंतर", // needs-review
    "tidy.cat.duplicate-headers": "दोहराए गए शीर्षक", // needs-review
    "tidy.cat.near-duplicates": "लगभग-दोहराव", // needs-review
    "tidy.cat.name-mismatches": "नाम में अंतर", // needs-review
    "tidy.cat.photo-issues": "फ़ोटो की गड़बड़ियाँ", // needs-review
    "tidy.audit-copy": "  ({n} में से प्रति {i})", // needs-review
    "tidy.audit-line": " — पंक्ति {n}", // needs-review
    "tidy.audit-heading": "{file} → शीर्षक: \"{section}\"", // needs-review
    "tidy.audit-expected": "होना चाहिए: {value}", // needs-review
    "tidy.audit-header-vs-created": "शीर्षक की तारीख {header} ≠ बनाया गया {created}", // needs-review
    "tidy.audit-stale-due": "खुला है, पर तय तारीख निकल चुकी ({due})", // needs-review
    "tidy.audit-dup-detail": "यह शीर्षक इस फ़ाइल में एक से ज़्यादा बार है। हर प्रति खोलें और उन्हें मिलाएँ या फ़ालतू हटाएँ।", // needs-review
    "tidy.audit-open-name": "खोलें: {name}", // needs-review
    "tidy.audit-open": "खोलें", // needs-review
    "tidy.audit-ignore": "अनदेखा करें", // needs-review
    "tidy.audit-ignored": "अनदेखा किया", // needs-review
    "tidy.audit-ignore-failed": "अनदेखा करना सेव नहीं हो सका: {error}", // needs-review
    "tidy.deleting": "हटाया जा रहा है…", // needs-review
    "tidy.deleted": "हटा दिया", // needs-review
    "tidy.audit-cannot-open": "खोला नहीं जा सकता — फ़ाइल या हिस्से का हवाला नहीं है।", // needs-review
    "tidy.audit-open-manually": "{file} → {section} खुद खोलें।", // needs-review
    "tidy.scanning-verbose": "{file} में लंबे रिकॉर्ड खोजे जा रहे हैं...", // needs-review
    "tidy.no-verbose": "कोई लंबा रिकॉर्ड नहीं मिला — मेमोरी कसी हुई है।", // needs-review
    "tidy.compact-review-failed": "कॉम्पैक्ट समीक्षा नहीं हो सकी: {error}", // needs-review
    "tidy.compact-count-one": "1 लंबा रिकॉर्ड मिला — कॉम्पैक्ट का स्तर चुनने के लिए लोड करें दबाएँ", // needs-review
    "tidy.compact-count-many": "{n} लंबे रिकॉर्ड मिले — हर एक पर कॉम्पैक्ट का स्तर चुनने के लिए लोड करें दबाएँ", // needs-review
    "tidy.load": "लोड करें", // needs-review
    "tidy.collapse": "▲ छोटा करें", // needs-review
    "tidy.smaller": "~{n}% छोटा", // needs-review
    "tidy.compact-level": "कॉम्पैक्ट का स्तर:", // needs-review
    "tidy.level-normal": "सामान्य", // needs-review
    "tidy.level-medium": "मध्यम", // needs-review
    "tidy.level-high": "ज़्यादा", // needs-review
    "tidy.level-warn-medium": "पुरानी टाइमलाइन प्रविष्टियाँ सारांश में बदल दी जाएँगी। ध्यान से देखें।", // needs-review
    "tidy.level-warn-high": "⚠ बहुत कड़ा — सिर्फ़ ज़रूरी बातें रखता है। सेव करने से पहले हर पंक्ति देखें।", // needs-review
    "tidy.before": "पहले", // needs-review
    "tidy.after": "बाद में — नीचे बदलें", // needs-review
    "tidy.could-not-load-original": "मूल रिकॉर्ड लोड नहीं हो सका।", // needs-review
    "tidy.no-compaction": "(इस स्तर पर कॉम्पैक्ट करने की ज़रूरत नहीं)", // needs-review
    "tidy.error": "गड़बड़ी: {error}", // needs-review
    "tidy.compacting-one": "1 हिस्सा कॉम्पैक्ट हो रहा है...", // needs-review
    "tidy.compacting-many": "{n} हिस्से कॉम्पैक्ट हो रहे हैं...", // needs-review
    "tidy.compacted": "कॉम्पैक्ट हुए: {list} · काम की मेमोरी में {kb} KB बचे", // needs-review
    "tidy.val-empty": "खाली सामग्री सेव नहीं की जा सकती।", // needs-review
    "tidy.val-first-line": "पहली पंक्ति नाम के साथ ## शीर्षक होनी चाहिए — जैसे \"## {title}\"", // needs-review
    "tidy.val-header-changed": "शीर्षक बदल गया — पहली पंक्ति \"## {title}\" ही रखें", // needs-review
    "tidy.val-too-short": "सामग्री बहुत छोटी लग रही है — शायद गलती से मिट गई", // needs-review
    "tidy.tier-label-active": "सक्रिय", // needs-review
    "tidy.tier-label-archive": "आर्काइव", // needs-review
    "tidy.tier-label-cold": "तिजोरी", // needs-review
    "tidy.move-to-tier": "{tier} में ले जाएँ?", // needs-review
    "tidy.save-failed-short": "सेव नहीं हो सका।", // needs-review
    "tidy.save-before-move-failed": "ले जाने से पहले सेव नहीं हो सका।", // needs-review
    "tidy.move-failed-short": "ले जाया नहीं जा सका।", // needs-review
    "tidy.unsupported-move": "यह स्तर बदलाव संभव नहीं है।", // needs-review
    "tidy.moved-to-tier": "\"{section}\" को {tier} में ले जाया गया।", // needs-review
    "tidy.close-failed": "बंद नहीं हो सका: {error}", // needs-review
    "tidy.reopen-failed": "फिर से नहीं खुल सका: {error}", // needs-review
    "tidy.not-found": "\"{section}\" नहीं मिला।", // needs-review
    "tidy.find-none": "कोई मेल नहीं", // needs-review
    "tidy.find-pos": "{n} में से {i} · \"{word}\"", // needs-review
    "tidy.health-stat": "**{active}K सक्रिय + {archive}K आर्काइव · कुल मिलाकर Claude के बजट का {pct}%।**", // needs-review
    "tidy.health-intro-a": "📦 आपकी मेमोरी भरने लगी है — {stat}\n\nWhosWhoZoo की मेमोरी के तीन स्तर हैं — दूसरे स्तर को जानने का यह अच्छा मौका है।\n\n  • सक्रिय — जो हर चैट में लोड होता है\n  • आर्काइव — पुराने रिकॉर्ड, जो सिर्फ़ 📦 आर्काइव चालू होने पर लोड होते हैं\n  • तिजोरी — हमेशा खोजे जा सकते हैं, कभी अपने-आप लोड नहीं होते (ज़रूरत पड़ने पर हम इस पर लौटेंगे)\n\nसक्रिय मेमोरी भरने पर जगह बनाने के कुछ तरीके हैं:\n\n  • /archive-review — AI आर्काइव में भेजने लायक रिकॉर्ड सुझाता है\n  • /compact-review — AI लंबे रिकॉर्ड सुझाता है जिन्हें आप छोटा कर सकते हैं\n  • /browse people (या कोई भी फ़ाइल) — सभी रिकॉर्ड आकार के क्रम में देखें\n  • /edit [नाम] से कोई भी रिकॉर्ड खोलें और उसे खुद भेजने के लिए → आर्काइव दबाएँ\n\nकोई जल्दी नहीं। जब पाँच मिनट हों, तब कर लें।", // needs-review
    "tidy.health-intro-ab": "📦 आपकी मेमोरी भर रही है — {stat}\n\nआपने आर्काइव करना शुरू कर दिया है (बढ़िया — यही दूसरा स्तर है)। अब तीसरे स्तर को जानने का अच्छा मौका है:\n\n  • सक्रिय + आर्काइव — जो आप पहले से जानते हैं\n  • **तिजोरी** — हमेशा के लिए रखा जाता है, /recall से खोजा जा सकता है, कभी अपने-आप लोड नहीं होता। आकार की कोई सीमा नहीं।\n\nयहाँ से दो रास्ते:\n\n  • /archive-review — और सक्रिय रिकॉर्ड आर्काइव में भेजें\n  • /deep-review — पुराने आर्काइव रिकॉर्ड तिजोरी में भेजें\n\nआपके पास क्या है, यह देखने के लिए: /browse archive people आर्काइव किए गए लोगों को आकार के क्रम में दिखाता है। किसी भी /edit [नाम] विंडो में → तिजोरी बटन रिकॉर्ड को सीधे भेज देता है। वे आपके ही रहते हैं — /recall [नाम या विषय] तिजोरी में कुछ भी तुरंत ढूँढ लेता है।", // needs-review
    "tidy.health-intro-b": "📦 आपका आर्काइव काफ़ी बड़ा हो गया है — {stat}\n\nआप नियमित रूप से आर्काइव कर रहे हैं। लंबे समय तक बढ़ते रहने के लिए तीसरा स्तर ही रास्ता है:\n\n**तिजोरी** — ऐसे रिकॉर्ड जो आप रखते हैं पर कभी अपने-आप लोड नहीं होते। /recall [नाम या विषय] से खोजे जा सकते हैं। **कोई सीमा नहीं।**\n\nशुरू करने के तीन तरीके:\n\n  • /deep-review — AI भेजने लायक आर्काइव रिकॉर्ड दिखाता है\n  • /browse archive people — आर्काइव रिकॉर्ड आकार के क्रम में देखें; सबसे बड़े चुनें\n  • /edit [नाम] → सीधे भेजने के लिए → तिजोरी दबाएँ\n\nकुछ भी हटाया नहीं जाता। /recall उसे वापस लाता है; /restore [नाम] भेजे गए रिकॉर्ड को वापस ला देता है।", // needs-review
    "tidy.nudge-stat": "कुल {pct}% ({active}K सक्रिय + {archive}K आर्काइव)", // needs-review
    "tidy.nudge-info-a": "📦 मेमोरी {stat} पर है। सुझाव देखने के लिए /archive-review, या रिकॉर्ड आकार के क्रम में देखने के लिए /browse चलाएँ।", // needs-review
    "tidy.nudge-info-ab": "📦 मेमोरी {stat} पर है। सक्रिय → आर्काइव के लिए /archive-review, या आर्काइव → तिजोरी शुरू करने के लिए /deep-review चलाएँ।", // needs-review
    "tidy.nudge-info-b": "📦 मेमोरी {stat} पर है। पुराने आर्काइव आइटम तिजोरी में भेजने के लिए /deep-review चलाएँ। उन्हें आकार के क्रम में देखने के लिए /browse archive।", // needs-review
    "tidy.nudge-warn-a": "⚠ मेमोरी {stat} पर है। सक्रिय मेमोरी भर रही है — जगह बनाने के लिए /archive-review या /compact-review चलाएँ।", // needs-review
    "tidy.nudge-warn-ab": "⚠ मेमोरी {stat} पर है। /archive-review और /deep-review दोनों मदद करते हैं। गलती से कुछ भेज दें तो /restore [नाम]।", // needs-review
    "tidy.nudge-warn-b": "⚠ मेमोरी {stat} पर है। जल्दी /deep-review चलाएँ — कुल मिलाकर Claude की सीमा के करीब है। सबसे बड़े रिकॉर्ड /browse archive में दिखते हैं।", // needs-review
    "tidy.nudge-crit-a": "🚨 मेमोरी {stat} पर है। Claude की संदर्भ सीमा लगभग पूरी। रिकॉर्ड आर्काइव में भेजने के लिए अभी /archive-review चलाएँ।", // needs-review
    "tidy.nudge-crit-ab": "🚨 मेमोरी {stat} पर है। आर्काइव चालू करने पर Claude की संदर्भ सीमा पार हो जाएगी। अभी /archive-review और /deep-review चलाएँ।", // needs-review
    "tidy.nudge-crit-b": "🚨 मेमोरी {stat} पर है। आर्काइव चालू करने पर Claude की संदर्भ सीमा पार हो जाएगी — आपका संदेश नहीं जाएगा। अभी /deep-review चलाएँ।", // needs-review
    "help.summary-intro": "सभी कमांड उनके विवरण के साथ देखने के लिए / लिखें।", // needs-review
    "help.most-useful": "सबसे उपयोगी:", // needs-review
    "help.line-edit": "/edit [खोज]          — रिकॉर्ड देखें और संपादित करें (मुफ़्त)", // needs-review
    "help.line-references": "/references [विषय]  — पूरी मेमोरी में खोजें", // needs-review
    "help.line-archive": "/archive [खोज]       — किसी रिकॉर्ड को फ़ाइलिंग कैबिनेट में भेजें", // needs-review
    "help.line-recall": "/recall [खोज]        — तिजोरी देखें या उसमें खोजें", // needs-review
    "help.line-costs": "/costs              — अपना API खर्च देखें", // needs-review
    "help.line-cls": "/cls                — चैट साफ़ करें", // needs-review
    "help.no-internet": "Claude सिर्फ़ आपकी मेमोरी फ़ाइलों से जवाब देता है — इंटरनेट तक पहुँच नहीं है।", // needs-review
    "help.full-link": "पूरी कमांड सूची और लागत गाइड →", // needs-review
    "security.title": "लॉगिन इतिहास:", // needs-review
    "security.none": "अभी तक कोई लॉगिन दर्ज नहीं हुआ है।", // needs-review
    "security.unknown-location": "अज्ञात स्थान", // needs-review
    "security.count-one": "{n} सत्र (अधिकतम 20 सहेजे जाते हैं)। स्थान Cloudflare जियोलोकेशन के अनुसार है।", // needs-review
    "security.count-many": "{n} सत्र (अधिकतम 20 सहेजे जाते हैं)। स्थान Cloudflare जियोलोकेशन के अनुसार है।", // needs-review
    "security.load-failed": "लॉगिन इतिहास लोड नहीं हो सका: {error}", // needs-review
    "contacts.none": "{file} में कोई संपर्क नहीं मिला। पक्का करें कि यह आपके संपर्क ऐप से निकाली गई vCard (.vcf) या CSV फ़ाइल है।", // needs-review
    "contacts.warn-tokens": "\nअनुमानित नए टोकन: ~{n}।", // needs-review
    "contacts.warn-batch": " अगर मेमोरी लगभग भरी है, तो छोटे हिस्सों में इंपोर्ट करने पर विचार करें।", // needs-review
    "contacts.found-one": "{file} में 1 संपर्क मिला।{warn}", // needs-review
    "contacts.found-many": "{file} में {n} संपर्क मिले।{warn}", // needs-review
    "contacts.import-btn": "{n} इंपोर्ट करें", // needs-review
    "contacts.importing": "इंपोर्ट हो रहा है {i} / {n}…", // needs-review
    "contacts.importing-name": "इंपोर्ट हो रहा है {i} / {n} — {name}", // needs-review
    "contacts.added-one": "1 नया रिकॉर्ड जोड़ा गया", // needs-review
    "contacts.added-many": "{n} नए रिकॉर्ड जोड़े गए", // needs-review
    "contacts.skipped": "{n} पहले से थे (छोड़ दिए गए)", // needs-review
    "contacts.failed": "{n} असफल रहे", // needs-review
    "contacts.done": "✓ इंपोर्ट पूरा — {parts}। किसी भी रिकॉर्ड को देखने या बदलने के लिए /edit लिखें।", // needs-review
    "everyday.saved-next": "सेव हो गया। अगला बदलाव — {n} में से {i}। सेव करें दबाएँ या बताएँ क्या बदलना है।", // needs-review
    "everyday.saved-plain": "सेव हो गया।", // needs-review
    "everyday.op-warnings": " · ⚠ चेतावनियाँ: {list}", // needs-review
    "everyday.reopened-updated": "फिर से खोला और बदला गया — {file} ✓{warn}\n\n{summary}", // needs-review
    "everyday.saved-confirmed": "सेव हुआ और जाँचा गया — {file} ✓{warn}\n\n{summary}", // needs-review
    "everyday.saved-not-visible": "सेव हुआ — {file} (लिखा गया, पर दोबारा पढ़ने पर हिस्सा अभी नहीं दिख रहा)", // needs-review
    "everyday.saved-unverified": "सेव हुआ — {file} (जाँच नहीं हो सकी, अपना कनेक्शन देखें)", // needs-review
    "everyday.saved-no-readback": "सेव हुआ · दोबारा पढ़कर जाँच नहीं हो सकी", // needs-review
    "everyday.saved-verified": "सेव हुआ और जाँचा गया।", // needs-review
    "everyday.closed-loop-exists": "\"{title}\" नाम का एक बंद काम पहले से है। उसे फिर से खोलने या देखने के लिए खोलें, या मुझसे किसी और नाम से नई सूची बनाने को कहें।", // needs-review
    "everyday.couldnt-save": "सेव नहीं हो सका: {error}", // needs-review
    "everyday.couldnt-save-create": "सेव नहीं हो सका: {error}\n\nपहले मुझसे {name} के लिए नया रिकॉर्ड बनाने को कहें, फिर उसमें जानकारी जोड़ी जा सकेगी।", // needs-review
    "everyday.this-person": "इस व्यक्ति", // needs-review
    "everyday.cancelled-nothing": "रद्द — कुछ भी सेव नहीं हुआ।", // needs-review
    "everyday.back-unsaved": "यहाँ आपके बदलाव हैं। पहले सेव करें या रद्द करें पर टैप करें।", // needs-review
    "everyday.back-busy": "अभी काम चल रहा है। थोड़ा इंतज़ार करें।", // needs-review
    "everyday.cancelled-more": "रद्द — कुछ भी सेव नहीं हुआ। बाकी सुझाए गए बदलाव भी हटा दिए गए।", // needs-review
    "everyday.checklist-failed": "अपडेट नहीं हो सका: {error}", // needs-review
    "everyday.delete-photo": "फ़ोटो हटाएँ", // needs-review
    "everyday.photo-r2-missing": "आपके worker पर फ़ोटो स्टोरेज (R2) सेट नहीं है।", // needs-review
    "everyday.upload-failed": "अपलोड नहीं हो सका: {error}", // needs-review
    "everyday.src-view": "🔗 स्रोत देखें", // needs-review
    "everyday.src-checking": "🔗 स्रोत जाँचे जा रहे हैं…", // needs-review
    "everyday.src-finding": "🔗 स्रोत खोजे जा रहे हैं…", // needs-review
    "everyday.src-relabeled-one": "जवाब में {names} का हवाला है, जो आपके नोट्स में कोई रिकॉर्ड नहीं है। ये रिकॉर्ड जवाब की बात से मेल खाते हैं — हो सकता है बात ठीक यहीं से न आई हो।", // needs-review
    "everyday.src-relabeled-many": "जवाब में {names} का हवाला है, जो आपके नोट्स में रिकॉर्ड नहीं हैं। ये रिकॉर्ड जवाब की बात से मेल खाते हैं — हो सकता है बात ठीक यहीं से न आई हो।", // needs-review
    "everyday.src-none": "इस जवाब के लिए कोई खास रिकॉर्ड इस्तेमाल नहीं हुआ।", // needs-review
    "everyday.src-guessed": "इस जवाब में कोई स्रोत नहीं बताया गया। ये रिकॉर्ड सिर्फ़ उसमें आए नामों से मेल खाते हैं — हो सकता है बात यहाँ से न आई हो।", // needs-review
    "everyday.src-unverified-one": "इनमें से एक को अभी आपके नोट्स से नहीं जाँचा जा सका।", // needs-review
    "everyday.src-unverified-many": "इनमें से {n} को अभी आपके नोट्स से नहीं जाँचा जा सका।", // needs-review
    "everyday.src-ambiguous": "जवाब में {names} का हवाला है, जो किसी एक रिकॉर्ड की ओर इशारा नहीं करता, इसलिए पता नहीं चलता कि कौन-सा मतलब था।", // needs-review
    "everyday.src-missing-one": "जवाब में हवाला है, पर आपके नोट्स में कहीं नहीं मिला: {names}। उस रिकॉर्ड के बारे में कही बात पर सावधानी से भरोसा करें।", // needs-review
    "everyday.src-missing-many": "जवाब में हवाला है, पर आपके नोट्स में कहीं नहीं मिले: {names}। उन रिकॉर्ड के बारे में कही बात पर सावधानी से भरोसा करें।", // needs-review
    "everyday.journal-usage": "इस्तेमाल: /journal <आपकी प्रविष्टि>\n\nया आवाज़ से डायरी शुरू करने के लिए बातचीत मोड में गोले को दबाए रखें।", // needs-review
    "everyday.polishing": "प्रविष्टि सँवारी जा रही है...", // needs-review
    "everyday.journal-summary": "डायरी प्रविष्टि · {summary}", // needs-review
    "everyday.journal-summary-date": "डायरी प्रविष्टि · {date} {time}", // needs-review
    "everyday.cmd-partial": "लगता है आपने कमांड लिखना शुरू किया है। कुछ और अक्षर लिखें और मेनू से चुनने के लिए ↑/↓ इस्तेमाल करें, या पूरी सूची के लिए /help।", // needs-review
    "everyday.cmd-unknown": "अनजान कमांड: {cmd}\n\n/ लिखें और मेनू से चुनने के लिए ↑/↓ तीर इस्तेमाल करें, या पूरी सूची के लिए /help। अगर आप \"{cmd}\" को टेक्स्ट की तरह भेजना चाहते थे, तो शुरू का / हटा दें।", // needs-review
    "everyday.cache-new": "⚡ नया सत्र", // needs-review
    "model.quick": "तेज़", // needs-review
    "model.thorough": "गहन", // needs-review
    "everyday.badge-full": "{pct} भरा", // needs-review
    "header.vault": "तिजोरी", // needs-review
    "everyday.vault-in-context": "तिजोरी का रिकॉर्ड चैट में है", // needs-review
    "everyday.vault-clear": "हटाएँ", // needs-review
    "everyday.cache-hit": "💾 सस्ता", // needs-review
    "cmd.cost-legend": "¢ ज़्यादा से ज़्यादा कुछ सेंट · $ लगभग एक चैट संदेश जितना", // needs-review
    "notes.title": "मेरे नोट्स", // needs-review
    "notes.search": "सभी नोट्स में खोजें", // needs-review
    "notes.all": "सभी", // needs-review
    "notes.back": "वापस", // needs-review
    "notes.edit": "बदलें", // needs-review
    "notes.ask": "इसके बारे में पूछें", // needs-review
    "notes.ask-start": "{title} के बारे में:", // needs-review
    "notes.empty": "यहाँ अभी कुछ नहीं है।", // needs-review
    "notes.no-match": "कुछ नहीं मिला।", // needs-review
    "notes.archived": "आर्काइव किया हुआ", // needs-review
    "notes.archive-off": "आर्काइव किए गए नोट्स शामिल नहीं हैं। उन्हें जोड़ने के लिए चैट में 📦 आर्काइव चालू करें।", // needs-review
    "notes.closed": "बंद", // needs-review
    "notes.due": "{date} तक करना है", // needs-review
    "notes.due-today": "आज करना है", // needs-review
    "notes.overdue": "देर हो गई: {date} तक करना था", // needs-review
    "notes.tasks-done": "{total} में से {done} पूरे", // needs-review
    "notes.load-failed": "आपके नोट्स लोड नहीं हो सके: {error}", // needs-review
    "menu.title": "मेनू", // needs-review
    "menu.loops": "खुले काम", // needs-review
    "menu.loops-none": "अभी कोई खुला काम नहीं है।", // needs-review
    "menu.journal": "डायरी", // needs-review
    "menu.vault": "तिजोरी में खोजें", // needs-review
    "menu.clean": "मेमोरी साफ़ करें", // needs-review
    "menu.transfer": "मेरे दूसरे डिवाइस पर भेजें", // needs-review
    "menu.help": "मदद", // needs-review
    "menu.journal-write": "नई प्रविष्टि लिखें", // needs-review
    "menu.journal-past": "पिछली प्रविष्टियाँ", // needs-review
    "menu.clean-check": "समस्याएँ जाँचें", // needs-review
    "menu.clean-archive": "पुराने रिकॉर्ड आर्काइव में ले जाएँ", // needs-review
    "menu.clean-shorten": "लंबे रिकॉर्ड छोटे करें", // needs-review
    "menu.clean-vault": "पुराने रिकॉर्ड तिजोरी में ले जाएँ", // needs-review
    "everyday.analyzing-verbosity": "\"{section}\" कितना लंबा है, यह जाँचा जा रहा है...", // needs-review
    "everyday.updates-ready-many": "मेमोरी के {n} बदलाव तैयार — {n} में से 1 देखा जा रहा है। सेव करें दबाएँ या बताएँ क्या बदलना है।", // needs-review
    "everyday.update-ready": "मेमोरी का बदलाव तैयार — सेव करें दबाएँ या बताएँ क्या बदलना है।", // needs-review

    // ---- Photo UI ----
    "photo.strip.label":         "फ़ोटो ({n})", // needs-review
    "photo.strip.add":           "फ़ोटो जोड़ें", // needs-review

    // ---- Audit actions ----
    "audit.btn-delete-r2":       "R2 से हटाएँ", // needs-review
    "audit.btn-open-record":     "रिकॉर्ड खोलें", // needs-review
  }
};

// Current locale — set before app.js runs
const _savedLang = localStorage.getItem("whoszoo_lang") || "en";
const _locale = LOCALES[_savedLang] || LOCALES.en;

function t(key, vars) {
  let str = _locale[key] ?? LOCALES.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, "g"), () => v); // a function, so "$&" in v stays literal
    }
  }
  return str;
}

function applyLocale() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-html]").forEach(el => {
    // safe — all values are hardcoded strings from LOCALES, never user input
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    el.title = t(el.dataset.i18nTitle);
  });
  // Spoken name for icon-only buttons: phones never show a hover tooltip.
  document.querySelectorAll("[data-i18n-aria]").forEach(el => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
}
