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
    "settings.label-token-saver":  "Token Saver",
    "settings.hint-token-saver":   "Clears conversation history when you exit voice mode.",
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
    "chat.cold-storage-cleared": "Cold storage record cleared from context.",
    "chat.cleared":              "Chat cleared. Memory still loaded.",
    "chat.biometric-offer":      "Enable fingerprint unlock to sign in without typing your passphrase next time.",
    "chat.input-placeholder":    "Ask your memory...",
    "chat.attach-placeholder":   "Add instructions for the attached file...",
    "chat.last-login":           "Last login: {time}",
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
    "time.just-now":             "just now",

    // ---- Modals — Preview ----
    "modal.preview-title": "Memory Preview",
    "modal.btn-cancel":    "Cancel",
    "modal.btn-save":      "Save",

    // ---- Modals — Archive Review ----
    "modal.archive-title":      "Archive Review",
    "modal.btn-archive-cancel": "Cancel",
    "modal.btn-archive-confirm": "Archive Selected ({n})",

    // ---- Modals — Cold Storage Review ----
    "modal.deep-title":      "Cold Storage Review",
    "modal.btn-deep-cancel": "Cancel",
    "modal.btn-deep-confirm": "Move to Cold Storage ({n})",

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
    "error.memory-full": "Your memory is too big to send in one go. Turn 📦 Archive off, or move older records to cold storage with /deep-review.",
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
    "toast.context-reset":            "Context reset — memory still loaded.",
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
    "toast.model-sonnet":             "Switched to Sonnet (higher quality)",
    "toast.model-haiku":              "Switched to Haiku (lower cost)",
    "toast.voice-switched":           "Voice: {name}",
    "toast.voice-input-set":          "Voice input: {label}",
    "toast.photo-delete-failed":      "Could not delete photo: {error}",
    "cmd.desc.archive":                    "move a record to archive (fuzzy search)",
    "cmd.desc.archive-review":             "AI suggests archive candidates · add [file] [deep] [context]",
    "cmd.desc.archive-review-ignored":     "view and un-ignore dismissed archive suggestions",
    "cmd.desc.deep":                       "move a record to cold storage (rarely accessed tier)",
    "cmd.desc.deep-review":                "AI suggests cold storage candidates from long-term tier",
    "cmd.desc.deep-review-ignored":        "view and un-ignore dismissed deep-review suggestions",
    "cmd.desc.audit":                      "scan memory for integrity issues (quick scan, free)",
    "cmd.desc.audit-deep":                 "+ Haiku-assisted near-duplicate and name-mismatch detection (~3¢)",
    "cmd.desc.audit-ignored":              "view and un-ignore dismissed audit findings",
    "cmd.desc.restore":                    "restore a record from archive or cold storage back to active",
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
    "cmd.desc.browse-cold-people":         "list cold-storage people sorted by size",
    "cmd.desc.browse-cold-loops":          "list cold-storage loops sorted by size",
    "cmd.desc.browse-cold-fragments":      "list cold-storage fragments sorted by size",
    "cmd.desc.browse-cold-reflections":    "list cold-storage reflections sorted by size",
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
    "cmd.desc.recall":                     "browse cold storage headings · ¢ with a search term",
    "cmd.desc.references":                 "find all records that mention a name or topic",
    "cmd.desc.import-contacts":             "import contacts from a .vcf (vCard) or .csv file — creates people.md records",
    "cmd.desc.reset":                      "wipe all memory files to blank templates (requires Access Key)",
    "cmd.desc.transfer":                   "send this conversation to your other device (picked up within 12 hours)",
    "transfer.sent":                       "📲 Sent. Open WhosWhoZoo on your other device to pick it up (kept for 12 hours).",
    "transfer.nothing":                    "Nothing to transfer yet — this conversation is empty.",
    "transfer.too-large":                  "This conversation is too long to transfer. Try again after a context reset (/r).",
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
    "tooltip.deep-badge":      "Cold storage — tap to browse",
    "tooltip.cls-btn":         "Tap: clear chat (/cls) · Long-press: reset context (/r)",
    "tooltip.copy-chat":       "Copy conversation",
    "tooltip.settings":        "Settings",
    "tooltip.model-btn":       "Tap to switch model",
    "tooltip.archive-btn":     "Tap to include archive files in chat and search",
    "archive.label.off":       "📦 Archive: OFF",
    "archive.label.on":        "📦 Archive: ON",
    "archive.tip.off":         "Archive OFF — active memory only. Tap to include older archived records in chat and search.",
    "archive.tip.on":          "Archive ON — older records included in chat. Uses more tokens. Tap to turn off.",
    "header.context-reset":    "↺ Context Reset",
    "tooltip.vault-clear":     "Remove cold storage record from context",
    "tooltip.attach-btn":      "Attach file",
    "tooltip.conv-btn":        "Conversation Mode",
    "tooltip.conv-reset-ctx":  "Clear conversation history — memory stays loaded",
    "tooltip.conv-voice":      "Tap to cycle voices",
    "tooltip.conv-archive":    "Tap to include archive files in chat",
    "tooltip.conv-transfer":   "Send this conversation to your other device",
    "tooltip.conv-mute":       "Mute mic",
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
    "tooltip.cache-hit":       "Prompt cache hit — your memory was already cached, this message used ~90% fewer tokens",
    "tooltip.cache-miss":      "New session — memory was re-read and cached. Future messages this session will cost much less",
    "tooltip.dismiss":         "Dismiss",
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
    "tooltip.model-sonnet":      "Sonnet — smarter, more nuanced answers. ~5× higher cost per message. Tap to switch to Haiku.",
    "tooltip.model-haiku":       "Haiku — fast and low cost. Best for everyday questions. Tap to switch to Sonnet for complex tasks.",
    "tooltip.badge-memory-only": "~{totalK}K tokens · {pct} of memory budget (no chat history yet)",
    "tooltip.badge-breakdown":   "~{totalK}K tokens · {pct} of budget ({parts})",
    "tooltip.badge-part-memory": "{n}K memory",
    "tooltip.badge-part-vault":  "{n}K vault",
    "tooltip.badge-part-history":"{n}K history",
    "tooltip.conv-ctx-suffix":   " — tap ↺ to clear history if responses feel slow or incomplete",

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
    "everyday.context-warning": "{n} exchanges in · consider resetting to reduce token usage and costs.",
    "everyday.divider-label": "✓ Context Reset",
    "everyday.divider-text": "Claude only sees messages below this point.",
    "everyday.welcome-title": "Who's in your zoo?",
    "everyday.welcome-sub": "Tell me about the people in your life — then ask me anything about them.",
    "everyday.welcome-starter-1": "I just met [Name] at [place], they work at [company]",
    "everyday.welcome-starter-2": "Add a fragment: [something quick to remember]",
    "everyday.welcome-starter-3": "What do I know about [Name]?",
    "everyday.preview-new": "NEW RECORD → {file}",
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
    "everyday.hint-cold": "🔐 Search cold storage?",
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
    "everyday.delete-warn-cold": "⚠ Cold storage record — no restore path if deleted",
    "everyday.loop-closed": "Loop closed ✓",
    "everyday.loop-reopened": "Loop reopened",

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
    "settings.label-token-saver":  "Token Saver", // needs-review
    "settings.hint-token-saver":   "Borra el historial de conversación al salir del modo de voz.", // needs-review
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
    "chat.cold-storage-cleared": "Registro de almacenamiento frío eliminado del contexto.",
    "chat.cleared":              "Chat borrado. La memoria sigue cargada.",
    "chat.biometric-offer":      "Activa el desbloqueo por huella digital para iniciar sesión sin escribir tu frase la próxima vez.", // needs-review
    "chat.input-placeholder":    "Pregunta a tu memoria...", // needs-review
    "chat.attach-placeholder":   "Agrega instrucciones para el archivo adjunto...", // needs-review
    "chat.last-login":           "Último acceso: {time}", // needs-review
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
    "time.just-now":             "hace un momento", // needs-review

    // ---- Modals — Preview ----
    "modal.preview-title": "Vista previa de memoria",
    "modal.btn-cancel":    "Cancelar",
    "modal.btn-save":      "Guardar",

    // ---- Modals — Archive Review ----
    "modal.archive-title":       "Revisión de archivo",
    "modal.btn-archive-cancel":  "Cancelar",
    "modal.btn-archive-confirm": "Archivar seleccionados ({n})",

    // ---- Modals — Cold Storage Review ----
    "modal.deep-title":       "Revisión de almacenamiento frío",
    "modal.btn-deep-cancel":  "Cancelar",
    "modal.btn-deep-confirm": "Mover a almacenamiento frío ({n})",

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
    "error.memory-full": "Tu memoria es demasiado grande para enviarla de una vez. Desactiva 📦 Archivo o mueve registros antiguos al almacenamiento en frío con /deep-review.", // needs-review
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
    "toast.context-reset":            "Contexto restablecido — la memoria sigue cargada.",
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
    "toast.model-sonnet":             "Cambiado a Sonnet (mayor calidad)",
    "toast.model-haiku":              "Cambiado a Haiku (menor costo)",
    "toast.voice-switched":           "Voz: {name}",
    "toast.voice-input-set":          "Entrada de voz: {label}",
    "toast.photo-delete-failed":      "No se pudo eliminar la foto: {error}", // needs-review
    "cmd.desc.archive":                    "mover un registro al archivo (búsqueda aproximada)", // needs-review
    "cmd.desc.archive-review":             "la IA sugiere candidatos para archivar · añade [archivo] [deep] [contexto]", // needs-review
    "cmd.desc.archive-review-ignored":     "ver y restaurar sugerencias de archivo ignoradas", // needs-review
    "cmd.desc.deep":                       "mover un registro a almacenamiento en frío (nivel de acceso infrecuente)", // needs-review
    "cmd.desc.deep-review":                "la IA sugiere candidatos para almacenamiento en frío desde el nivel a largo plazo", // needs-review
    "cmd.desc.deep-review-ignored":        "ver y restaurar sugerencias de revisión profunda ignoradas", // needs-review
    "cmd.desc.audit":                      "analizar la memoria en busca de problemas de integridad (análisis rápido, gratuito)", // needs-review
    "cmd.desc.audit-deep":                 "+ detección asistida por Haiku de casi-duplicados y discrepancias de nombres (~3¢)", // needs-review
    "cmd.desc.audit-ignored":              "ver y restaurar hallazgos de auditoría ignorados", // needs-review
    "cmd.desc.restore":                    "restaurar un registro del archivo o almacenamiento en frío a activo", // needs-review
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
    "cmd.desc.browse-cold-people":         "listar personas en almacenamiento en frío ordenadas por tamaño", // needs-review
    "cmd.desc.browse-cold-loops":          "listar bucles en almacenamiento en frío ordenados por tamaño", // needs-review
    "cmd.desc.browse-cold-fragments":      "listar fragmentos en almacenamiento en frío ordenados por tamaño", // needs-review
    "cmd.desc.browse-cold-reflections":    "listar reflexiones en almacenamiento en frío ordenadas por tamaño", // needs-review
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
    "cmd.desc.recall":                     "explorar encabezados de almacenamiento en frío · ¢ con un término de búsqueda", // needs-review
    "cmd.desc.references":                 "encontrar todos los registros que mencionan un nombre o tema", // needs-review
    "cmd.desc.import-contacts":             "importar contactos desde un archivo .vcf (vCard) o .csv — crea registros en people.md", // needs-review
    "cmd.desc.reset":                      "borrar todos los archivos de memoria a plantillas en blanco (requiere Clave de Acceso)", // needs-review
    "cmd.desc.transfer":                   "enviar esta conversación a tu otro dispositivo (disponible durante 12 horas)", // needs-review
    "transfer.sent":                       "📲 Enviada. Abre WhosWhoZoo en tu otro dispositivo para continuarla (se guarda 12 horas).", // needs-review
    "transfer.nothing":                    "Aún no hay nada que transferir — esta conversación está vacía.", // needs-review
    "transfer.too-large":                  "Esta conversación es demasiado larga para transferirla. Inténtalo de nuevo después de reiniciar el contexto (/r).", // needs-review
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
    "tooltip.deep-badge":      "Almacenamiento en frío — toca para explorar", // needs-review
    "tooltip.cls-btn":         "Toca: limpiar chat (/cls) · Mantén: restablecer contexto (/r)", // needs-review
    "tooltip.copy-chat":       "Copiar conversación", // needs-review
    "tooltip.settings":        "Configuración", // needs-review
    "tooltip.model-btn":       "Toca para cambiar modelo", // needs-review
    "tooltip.archive-btn":     "Toca para incluir archivos del archivo en el chat y búsqueda", // needs-review
    "archive.label.off":       "📦 Archivo: OFF", // needs-review
    "archive.label.on":        "📦 Archivo: ON", // needs-review
    "archive.tip.off":         "Archivo DESACTIVADO — solo memoria activa. Toca para incluir registros más antiguos.", // needs-review
    "archive.tip.on":          "Archivo ACTIVADO — registros antiguos incluidos. Usa más tokens. Toca para desactivar.", // needs-review
    "header.context-reset":    "↺ Restablecer contexto", // needs-review
    "tooltip.vault-clear":     "Eliminar registro de almacenamiento en frío del contexto", // needs-review
    "tooltip.attach-btn":      "Adjuntar archivo", // needs-review
    "tooltip.conv-btn":        "Modo conversación", // needs-review
    "tooltip.conv-reset-ctx":  "Limpiar historial de conversación — la memoria permanece cargada", // needs-review
    "tooltip.conv-voice":      "Toca para cambiar voz", // needs-review
    "tooltip.conv-archive":    "Toca para incluir archivos del archivo en el chat", // needs-review
    "tooltip.conv-transfer":   "Enviar esta conversación a tu otro dispositivo", // needs-review
    "tooltip.conv-mute":       "Silenciar micrófono", // needs-review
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
    "tooltip.cache-hit":       "Caché de prompt activo — tu memoria ya estaba en caché, este mensaje usó ~90% menos tokens", // needs-review
    "tooltip.cache-miss":      "Nueva sesión — la memoria fue releída y cacheada. Los mensajes futuros costarán mucho menos", // needs-review
    "tooltip.dismiss":         "Descartar", // needs-review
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
    "tooltip.model-sonnet":    "Sonnet — respuestas más inteligentes y matizadas. ~5× mayor costo por mensaje. Toca para cambiar a Haiku.", // needs-review
    "tooltip.model-haiku":       "Haiku — rápido y económico. Ideal para preguntas cotidianas. Toca para cambiar a Sonnet en tareas complejas.", // needs-review
    "tooltip.badge-memory-only": "~{totalK}K tokens · {pct} del presupuesto de memoria (sin historial de chat aún)", // needs-review
    "tooltip.badge-breakdown":   "~{totalK}K tokens · {pct} del presupuesto ({parts})", // needs-review
    "tooltip.badge-part-memory": "{n}K memoria", // needs-review
    "tooltip.badge-part-vault":  "{n}K bóveda", // needs-review
    "tooltip.badge-part-history":"{n}K historial", // needs-review
    "tooltip.conv-ctx-suffix":   " — toca ↺ para limpiar el historial si las respuestas se sienten lentas o incompletas", // needs-review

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
    "everyday.context-warning": "{n} intercambios · considera restablecer el contexto para reducir el uso de tokens y el costo.", // needs-review
    "everyday.divider-label": "✓ Contexto restablecido", // needs-review
    "everyday.divider-text": "Claude solo ve los mensajes debajo de este punto.", // needs-review
    "everyday.welcome-title": "¿Quién hay en tu zoo?", // needs-review
    "everyday.welcome-sub": "Cuéntame sobre las personas de tu vida — luego pregúntame lo que quieras sobre ellas.", // needs-review
    "everyday.welcome-starter-1": "Acabo de conocer a [Nombre] en [lugar], trabaja en [empresa]", // needs-review
    "everyday.welcome-starter-2": "Agrega un fragmento: [algo breve que recordar]", // needs-review
    "everyday.welcome-starter-3": "¿Qué sé de [Nombre]?", // needs-review
    "everyday.preview-new": "NUEVO REGISTRO → {file}", // needs-review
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
    "everyday.hint-cold": "🔐 ¿Buscar en el almacenamiento en frío?", // needs-review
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
    "everyday.delete-warn-cold": "⚠ Registro en almacenamiento en frío — si lo eliminas, no se puede restaurar", // needs-review
    "everyday.loop-closed": "Tarea cerrada ✓", // needs-review
    "everyday.loop-reopened": "Tarea reabierta", // needs-review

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
    "settings.label-token-saver":  "Token Saver", // needs-review
    "settings.hint-token-saver":   "Efface l'historique de conversation en quittant le mode vocal.", // needs-review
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
    "chat.cold-storage-cleared": "Enregistrement du stockage froid supprimé du contexte.",
    "chat.cleared":              "Chat effacé. La mémoire est toujours chargée.",
    "chat.biometric-offer":      "Activez le déverrouillage par empreinte pour vous connecter sans saisir votre phrase la prochaine fois.", // needs-review
    "chat.input-placeholder":    "Interrogez votre mémoire...", // needs-review
    "chat.attach-placeholder":   "Ajoutez des instructions pour le fichier joint...", // needs-review
    "chat.last-login":           "Dernière connexion : {time}", // needs-review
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
    "time.just-now":             "à l'instant", // needs-review

    // ---- Modals — Preview ----
    "modal.preview-title": "Aperçu de la mémoire",
    "modal.btn-cancel":    "Annuler",
    "modal.btn-save":      "Enregistrer",

    // ---- Modals — Archive Review ----
    "modal.archive-title":       "Révision de l'archive",
    "modal.btn-archive-cancel":  "Annuler",
    "modal.btn-archive-confirm": "Archiver la sélection ({n})",

    // ---- Modals — Cold Storage Review ----
    "modal.deep-title":       "Révision du stockage froid",
    "modal.btn-deep-cancel":  "Annuler",
    "modal.btn-deep-confirm": "Déplacer vers le stockage froid ({n})",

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
    "error.memory-full": "Votre mémoire est trop volumineuse pour être envoyée d'un coup. Désactivez 📦 Archive ou déplacez les anciens enregistrements vers le stockage à froid avec /deep-review.", // needs-review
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
    "toast.context-reset":            "Contexte réinitialisé — la mémoire est toujours chargée.",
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
    "toast.model-sonnet":             "Passé à Sonnet (meilleure qualité)",
    "toast.model-haiku":              "Passé à Haiku (coût réduit)",
    "toast.voice-switched":           "Voix : {name}",
    "toast.voice-input-set":          "Saisie vocale : {label}",
    "toast.photo-delete-failed":      "Impossible de supprimer la photo : {error}", // needs-review
    "cmd.desc.archive":                    "déplacer un enregistrement vers l'archive (recherche approximative)", // needs-review
    "cmd.desc.archive-review":             "l'IA suggère des candidats à archiver · ajoutez [fichier] [deep] [contexte]", // needs-review
    "cmd.desc.archive-review-ignored":     "voir et restaurer les suggestions d'archive ignorées", // needs-review
    "cmd.desc.deep":                       "déplacer un enregistrement vers le stockage froid (niveau rarement consulté)", // needs-review
    "cmd.desc.deep-review":                "l'IA suggère des candidats au stockage froid depuis le niveau long terme", // needs-review
    "cmd.desc.deep-review-ignored":        "voir et restaurer les suggestions de révision approfondie ignorées", // needs-review
    "cmd.desc.audit":                      "analyser la mémoire pour détecter des problèmes d'intégrité (analyse rapide, gratuite)", // needs-review
    "cmd.desc.audit-deep":                 "+ détection assistée par Haiku des quasi-doublons et divergences de noms (~3¢)", // needs-review
    "cmd.desc.audit-ignored":              "voir et restaurer les résultats d'audit ignorés", // needs-review
    "cmd.desc.restore":                    "restaurer un enregistrement de l'archive ou du stockage froid vers l'actif", // needs-review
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
    "cmd.desc.browse-cold-people":         "lister les personnes en stockage froid triées par taille", // needs-review
    "cmd.desc.browse-cold-loops":          "lister les boucles en stockage froid triées par taille", // needs-review
    "cmd.desc.browse-cold-fragments":      "lister les fragments en stockage froid triés par taille", // needs-review
    "cmd.desc.browse-cold-reflections":    "lister les réflexions en stockage froid triées par taille", // needs-review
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
    "cmd.desc.recall":                     "parcourir les titres du stockage froid · ¢ avec un terme de recherche", // needs-review
    "cmd.desc.references":                 "trouver tous les enregistrements mentionnant un nom ou un sujet", // needs-review
    "cmd.desc.import-contacts":             "importer des contacts depuis un fichier .vcf (vCard) ou .csv — crée des enregistrements dans people.md", // needs-review
    "cmd.desc.reset":                      "réinitialiser tous les fichiers mémoire à des modèles vierges (nécessite la Clé d'Accès)", // needs-review
    "cmd.desc.transfer":                   "envoyer cette conversation vers votre autre appareil (à récupérer dans les 12 heures)", // needs-review
    "transfer.sent":                       "📲 Envoyée. Ouvrez WhosWhoZoo sur votre autre appareil pour la récupérer (conservée 12 heures).", // needs-review
    "transfer.nothing":                    "Rien à transférer pour l'instant — cette conversation est vide.", // needs-review
    "transfer.too-large":                  "Cette conversation est trop longue pour être transférée. Réessayez après une réinitialisation du contexte (/r).", // needs-review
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
    "tooltip.deep-badge":      "Stockage froid — appuyez pour parcourir", // needs-review
    "tooltip.cls-btn":         "Appuyer : effacer le chat (/cls) · Maintenir : réinitialiser le contexte (/r)", // needs-review
    "tooltip.copy-chat":       "Copier la conversation", // needs-review
    "tooltip.settings":        "Paramètres", // needs-review
    "tooltip.model-btn":       "Appuyez pour changer de modèle", // needs-review
    "tooltip.archive-btn":     "Appuyez pour inclure les fichiers d'archive dans le chat et la recherche", // needs-review
    "archive.label.off":       "📦 Archive : OFF", // needs-review
    "archive.label.on":        "📦 Archive : ON", // needs-review
    "archive.tip.off":         "Archive DÉSACTIVÉE — mémoire active uniquement. Appuyez pour inclure les anciens enregistrements.", // needs-review
    "archive.tip.on":          "Archive ACTIVÉE — anciens enregistrements inclus. Utilise plus de tokens. Appuyez pour désactiver.", // needs-review
    "header.context-reset":    "↺ Réinitialiser le contexte", // needs-review
    "tooltip.vault-clear":     "Retirer l'enregistrement du stockage froid du contexte", // needs-review
    "tooltip.attach-btn":      "Joindre un fichier", // needs-review
    "tooltip.conv-btn":        "Mode conversation", // needs-review
    "tooltip.conv-reset-ctx":  "Effacer l'historique de conversation — la mémoire reste chargée", // needs-review
    "tooltip.conv-voice":      "Appuyez pour changer de voix", // needs-review
    "tooltip.conv-archive":    "Appuyez pour inclure les fichiers d'archive dans le chat", // needs-review
    "tooltip.conv-transfer":   "Envoyer cette conversation vers votre autre appareil", // needs-review
    "tooltip.conv-mute":       "Couper le microphone", // needs-review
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
    "tooltip.cache-hit":       "Cache de prompt actif — votre mémoire était déjà en cache, ce message a utilisé ~90% moins de tokens", // needs-review
    "tooltip.cache-miss":      "Nouvelle session — la mémoire a été relue et mise en cache. Les futurs messages coûteront beaucoup moins", // needs-review
    "tooltip.dismiss":         "Ignorer", // needs-review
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
    "tooltip.model-sonnet":    "Sonnet — réponses plus intelligentes et nuancées. ~5× coût plus élevé par message. Appuyez pour passer à Haiku.", // needs-review
    "tooltip.model-haiku":       "Haiku — rapide et économique. Idéal pour les questions quotidiennes. Appuyez pour passer à Sonnet pour les tâches complexes.", // needs-review
    "tooltip.badge-memory-only": "~{totalK}K tokens · {pct} du budget mémoire (pas encore d'historique)", // needs-review
    "tooltip.badge-breakdown":   "~{totalK}K tokens · {pct} du budget ({parts})", // needs-review
    "tooltip.badge-part-memory": "{n}K mémoire", // needs-review
    "tooltip.badge-part-vault":  "{n}K coffre", // needs-review
    "tooltip.badge-part-history":"{n}K historique", // needs-review
    "tooltip.conv-ctx-suffix":   " — appuyez sur ↺ pour effacer l'historique si les réponses semblent lentes ou incomplètes", // needs-review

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
    "everyday.context-warning": "{n} échanges · pensez à réinitialiser le contexte pour réduire les jetons utilisés et le coût.", // needs-review
    "everyday.divider-label": "✓ Contexte réinitialisé", // needs-review
    "everyday.divider-text": "Claude ne voit que les messages sous ce point.", // needs-review
    "everyday.welcome-title": "Qui vit dans votre zoo ?", // needs-review
    "everyday.welcome-sub": "Parlez-moi des personnes de votre vie — puis posez-moi n'importe quelle question à leur sujet.", // needs-review
    "everyday.welcome-starter-1": "Je viens de rencontrer [Nom] à [lieu], cette personne travaille chez [entreprise]", // needs-review
    "everyday.welcome-starter-2": "Ajoutez un fragment : [quelque chose de rapide à retenir]", // needs-review
    "everyday.welcome-starter-3": "Qu'est-ce que je sais sur [Nom] ?", // needs-review
    "everyday.preview-new": "NOUVEL ENREGISTREMENT → {file}", // needs-review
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
    "everyday.hint-cold": "🔐 Chercher dans le stockage à froid ?", // needs-review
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
    "everyday.delete-warn-cold": "⚠ Enregistrement du stockage à froid — impossible de le restaurer s'il est supprimé", // needs-review
    "everyday.loop-closed": "Boucle fermée ✓", // needs-review
    "everyday.loop-reopened": "Boucle rouverte", // needs-review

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
    "settings.label-token-saver":  "Token Saver", // needs-review
    "settings.hint-token-saver":   "वॉइस मोड से बाहर निकलने पर बातचीत का इतिहास हटाता है।", // needs-review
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
    "chat.cold-storage-cleared": "Cold storage रिकॉर्ड संदर्भ से हटा दिया गया।", // needs-review
    "chat.cleared":              "Chat साफ हो गया। मेमोरी अभी भी लोड है।", // needs-review
    "chat.biometric-offer":      "अगली बार फ्रेज़ टाइप किए बिना साइन इन करने के लिए फिंगरप्रिंट अनलॉक चालू करें।", // needs-review
    "chat.input-placeholder":    "अपनी मेमोरी से पूछें...", // needs-review
    "chat.attach-placeholder":   "संलग्न फ़ाइल के लिए निर्देश जोड़ें...", // needs-review
    "chat.last-login":           "आखिरी लॉगिन: {time}", // needs-review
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
    "time.just-now":             "अभी-अभी", // needs-review

    // ---- Modals — Preview ----
    "modal.preview-title": "मेमोरी प्रीव्यू", // needs-review
    "modal.btn-cancel":    "रद्द करें", // needs-review
    "modal.btn-save":      "सेव करें", // needs-review

    // ---- Modals — Archive Review ----
    "modal.archive-title":      "आर्काइव समीक्षा", // needs-review
    "modal.btn-archive-cancel": "रद्द करें", // needs-review
    "modal.btn-archive-confirm": "चुने हुए आर्काइव करें ({n})", // needs-review

    // ---- Modals — Cold Storage Review ----
    "modal.deep-title":      "Cold Storage समीक्षा", // needs-review
    "modal.btn-deep-cancel": "रद्द करें", // needs-review
    "modal.btn-deep-confirm": "Cold Storage में ले जाएँ ({n})", // needs-review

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
    "error.memory-full": "आपकी मेमोरी एक बार में भेजने के लिए बहुत बड़ी है। 📦 आर्काइव बंद करें, या /deep-review से पुराने रिकॉर्ड cold storage में भेजें।", // needs-review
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
    "toast.context-reset":            "संदर्भ रीसेट हो गया — मेमोरी अभी भी लोड है।", // needs-review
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
    "toast.model-sonnet":             "Sonnet पर स्विच किया (बेहतर गुणवत्ता)", // needs-review
    "toast.model-haiku":              "Haiku पर स्विच किया (कम लागत)", // needs-review
    "toast.voice-switched":           "आवाज़: {name}", // needs-review
    "toast.voice-input-set":          "वॉयस इनपुट: {label}", // needs-review
    "toast.photo-delete-failed":      "फ़ोटो नहीं हटाई जा सकी: {error}", // needs-review
    "cmd.desc.archive":                    "एक रिकॉर्ड को आर्काइव में ले जाएँ (फ़ज़ी सर्च)", // needs-review
    "cmd.desc.archive-review":             "AI आर्काइव उम्मीदवार सुझाता है · [file] [deep] [context] जोड़ें", // needs-review
    "cmd.desc.archive-review-ignored":     "नज़रअंदाज़ की गई आर्काइव सुझावें देखें और पुनः चालू करें", // needs-review
    "cmd.desc.deep":                       "एक रिकॉर्ड को cold storage में ले जाएँ (कम एक्सेस वाला स्तर)", // needs-review
    "cmd.desc.deep-review":                "AI long-term स्तर से cold storage उम्मीदवार सुझाता है", // needs-review
    "cmd.desc.deep-review-ignored":        "नज़रअंदाज़ की गई deep-review सुझावें देखें और पुनः चालू करें", // needs-review
    "cmd.desc.audit":                      "मेमोरी में अखंडता समस्याएँ जाँचें (त्वरित स्कैन, मुफ़्त)", // needs-review
    "cmd.desc.audit-deep":                 "+ Haiku-सहायता से नज़दीकी-डुप्लीकेट और नाम-मिसमैच पहचान (~3¢)", // needs-review
    "cmd.desc.audit-ignored":              "नज़रअंदाज़ किए गए ऑडिट परिणाम देखें और पुनः चालू करें", // needs-review
    "cmd.desc.restore":                    "आर्काइव या cold storage से कोई रिकॉर्ड सक्रिय में वापस लाएँ", // needs-review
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
    "cmd.desc.browse-cold-people":         "cold storage के लोगों को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-cold-loops":          "cold storage के loops को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-cold-fragments":      "cold storage के fragments को आकार के अनुसार सूचीबद्ध करें", // needs-review
    "cmd.desc.browse-cold-reflections":    "cold storage के reflections को आकार के अनुसार सूचीबद्ध करें", // needs-review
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
    "cmd.desc.recall":                     "cold storage हेडिंग ब्राउज़ करें · खोज शब्द के साथ ¢ लागत", // needs-review
    "cmd.desc.references":                 "किसी नाम या विषय का उल्लेख करने वाले सभी रिकॉर्ड खोजें", // needs-review
    "cmd.desc.import-contacts":             ".vcf (vCard) या .csv फ़ाइल से संपर्क इंपोर्ट करें — people.md में रिकॉर्ड बनाता है", // needs-review
    "cmd.desc.reset":                      "सभी मेमोरी फ़ाइलें खाली टेम्पलेट पर रीसेट करें (Access Key ज़रूरी)", // needs-review
    "cmd.desc.transfer":                   "इस बातचीत को अपने दूसरे डिवाइस पर भेजें (12 घंटे तक उपलब्ध रहती है)", // needs-review
    "transfer.sent":                       "📲 भेज दिया गया। इसे पाने के लिए अपने दूसरे डिवाइस पर WhosWhoZoo खोलें (12 घंटे तक सुरक्षित)।", // needs-review
    "transfer.nothing":                    "ट्रांसफ़र करने के लिए अभी कुछ नहीं है — यह बातचीत खाली है।", // needs-review
    "transfer.too-large":                  "यह बातचीत ट्रांसफ़र करने के लिए बहुत लंबी है। कॉन्टेक्स्ट रीसेट (/r) के बाद फिर कोशिश करें।", // needs-review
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
    "tooltip.deep-badge":      "Cold storage — ब्राउज़ करने के लिए टैप करें", // needs-review
    "tooltip.cls-btn":         "टैप: chat साफ करें (/cls) · लंबा दबाएँ: संदर्भ रीसेट करें (/r)", // needs-review
    "tooltip.copy-chat":       "बातचीत कॉपी करें", // needs-review
    "tooltip.settings":        "सेटिंग्स", // needs-review
    "tooltip.model-btn":       "मॉडल बदलने के लिए टैप करें", // needs-review
    "tooltip.archive-btn":     "chat और खोज में आर्काइव फ़ाइलें शामिल करने के लिए टैप करें", // needs-review
    "archive.label.off":       "📦 आर्काइव: बंद", // needs-review
    "archive.label.on":        "📦 आर्काइव: चालू", // needs-review
    "archive.tip.off":         "आर्काइव बंद — केवल सक्रिय मेमोरी। पुराने रिकॉर्ड शामिल करने के लिए टैप करें।", // needs-review
    "archive.tip.on":          "आर्काइव चालू — पुराने रिकॉर्ड शामिल हैं। अधिक tokens उपयोग होंगे। बंद करने के लिए टैप करें।", // needs-review
    "header.context-reset":    "↺ संदर्भ रीसेट", // needs-review
    "tooltip.vault-clear":     "संदर्भ से cold storage रिकॉर्ड हटाएँ", // needs-review
    "tooltip.attach-btn":      "फ़ाइल अटैच करें", // needs-review
    "tooltip.conv-btn":        "बातचीत मोड", // needs-review
    "tooltip.conv-reset-ctx":  "बातचीत इतिहास साफ करें — मेमोरी लोड रहती है", // needs-review
    "tooltip.conv-voice":      "आवाज़ें बदलने के लिए टैप करें", // needs-review
    "tooltip.conv-archive":    "chat में आर्काइव फ़ाइलें शामिल करने के लिए टैप करें", // needs-review
    "tooltip.conv-transfer":   "इस बातचीत को अपने दूसरे डिवाइस पर भेजें", // needs-review
    "tooltip.conv-mute":       "माइक्रोफ़ोन म्यूट करें", // needs-review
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
    "tooltip.cache-hit":       "Prompt cache हिट — आपकी मेमोरी पहले से cache में थी, इस संदेश ने ~90% कम tokens उपयोग किए", // needs-review
    "tooltip.cache-miss":      "नया सत्र — मेमोरी दोबारा पढ़ी और cache की गई। इस सत्र के भविष्य के संदेशों की लागत बहुत कम होगी", // needs-review
    "tooltip.dismiss":         "खारिज करें", // needs-review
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
    "tooltip.model-sonnet":    "Sonnet — अधिक स्मार्ट और सूक्ष्म जवाब। प्रति संदेश ~5× अधिक लागत। Haiku पर स्विच करने के लिए टैप करें।", // needs-review
    "tooltip.model-haiku":       "Haiku — तेज़ और किफ़ायती। रोज़मर्रा के सवालों के लिए बेस्ट। जटिल कामों के लिए Sonnet पर स्विच करने के लिए टैप करें।", // needs-review
    "tooltip.badge-memory-only": "~{totalK}K टोकन · {pct} मेमोरी बजट का (अभी तक कोई चैट इतिहास नहीं)", // needs-review
    "tooltip.badge-breakdown":   "~{totalK}K टोकन · {pct} बजट का ({parts})", // needs-review
    "tooltip.badge-part-memory": "{n}K मेमोरी", // needs-review
    "tooltip.badge-part-vault":  "{n}K वॉल्ट", // needs-review
    "tooltip.badge-part-history":"{n}K इतिहास", // needs-review
    "tooltip.conv-ctx-suffix":   " — इतिहास साफ़ करने के लिए ↺ दबाएं अगर जवाब धीमे या अधूरे लगें", // needs-review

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
    "everyday.context-warning": "{n} बातचीत हो चुकी हैं · टोकन और खर्च कम करने के लिए संदर्भ रीसेट करने पर विचार करें।", // needs-review
    "everyday.divider-label": "✓ संदर्भ रीसेट", // needs-review
    "everyday.divider-text": "Claude सिर्फ़ इसके नीचे वाले संदेश देखता है।", // needs-review
    "everyday.welcome-title": "आपके ज़ू में कौन-कौन है?", // needs-review
    "everyday.welcome-sub": "मुझे अपनी ज़िंदगी के लोगों के बारे में बताइए — फिर उनके बारे में कुछ भी पूछिए।", // needs-review
    "everyday.welcome-starter-1": "मैं अभी [नाम] से [जगह] पर मिला/मिली, वे [कंपनी] में काम करते हैं", // needs-review
    "everyday.welcome-starter-2": "एक फ़्रैगमेंट जोड़ें: [याद रखने लायक कोई छोटी बात]", // needs-review
    "everyday.welcome-starter-3": "मैं [नाम] के बारे में क्या जानता/जानती हूँ?", // needs-review
    "everyday.preview-new": "नया रिकॉर्ड → {file}", // needs-review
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
    "everyday.hint-cold": "🔐 cold storage में खोजें?", // needs-review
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
    "everyday.delete-warn-cold": "⚠ cold storage रिकॉर्ड — हटाने के बाद वापस नहीं लाया जा सकता", // needs-review
    "everyday.loop-closed": "काम बंद हो गया ✓", // needs-review
    "everyday.loop-reopened": "काम फिर से खुल गया", // needs-review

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
}
