// Name pre-flight for /chat (v1.9.16).
//
// Haiku misses partial and misspelled names ("jason howel", "jason h") and
// then insists the person does not exist — investigated 2026-09-23, see
// CLAUDE.md "Haiku misses partial and misspelled name lookups". Memory
// delivery is complete; the miss is in the model matching a name it was
// given against a heading it can read. So the app does the matching it is
// bad at, deterministically, and tells the model which records the message
// probably means. The result goes into the DYNAMIC prompt block only — a
// per-message value in the cached block would bust the prompt cache.
//
// It only ever POINTS at a record ("did you mean Jason Howell?"); the model
// still answers from memory, and the prompt rule tells it to say who it took
// the name to be, so a wrong guess is visible rather than a quiet wrong answer.

// Everyday words that are also names. Matching them exactly would turn
// "I will call" into a question about Will Turner.
const NAME_WORDS = new Set(("will mark may bill june april august rose grace hope joy faith art sue pat rob frank ray dawn " +
  "sky amber ruby pearl jack sunny summer autumn winter penny chase hunter mason carter cash gene rich ward guy " +
  "drew rod don dean earl van max holly ivy iris lily daisy violet heather jade crystal skye bob nick sandy " +
  "young long brown white black green gray grey king wood woods hill hills stone rock price lane rivers banks " +
  "bell bush cook fox hall hunt knight lord love may miles moon nash page park parks pope power read reed rice " +
  "shaw small stark strong swift wells west young").split(/\s+/));

// Common words that must never count as a misspelled or sound-alike name.
const STOP = new Set(("a about above after again against all almost alone along already also always am among an and " +
  "another any anyone anything are around as ask asked at away back bad be became because been before being below " +
  "best better between big both but buy by call called came can cannot car care case cause change city come could " +
  "day days dear did didnt do does doing done dont down during each early else end even ever every eye face fact " +
  "family far feel felt few find fine first five for found four free friend friends from full game gave get gets " +
  "give given go goes going gone good got great group had half hand happen happy hard has have having he head hear " +
  "heard help her here hers herself hey hi high him himself his home house how however i id if im in info into is " +
  "it its itself just keep kind kids knew know known last late later least left less let life like line little " +
  "live lived look looking lot lots made make man many me mean meet men met mind mine miss mom more most mother much " +
  "must my myself name near need never new news next nice night no none nor not note notes nothing now number of " +
  "off often oh ok okay old on once one only open or other others our out over own part party people person place " +
  "plan play point put question quite rather really remember right said same saw say says school see seem seen " +
  "send sent set she should show side since six so some someone something sometimes soon sorry still stuff such " +
  "sure take talk talked team tell than thank thanks that the their them then there these they thing things think " +
  "this those though thought three through time times to today told too took toward try trying turn two under " +
  "until up upon us use used very visit wait want wanted was way we week weeks well went were what whats when " +
  "where which while who whom whose why wife with without woman women word words work worked world would year " +
  "years yes yet you your yours yesterday tomorrow tonight morning birthday anniversary dad son daughter sister " +
  "brother uncle aunt cousin husband boss job jobs office again also gift idea last lunch dinner trip call text " +
  "email phone number address doing ago much").split(/\s+/));

const norm = (s) => String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// A rough sound key: Steven/Stephen, Jon/John, Catherine/Kathryn, Sean/Shawn,
// Philip/Phillip all collapse to the same key.
function soundKey(w) {
  let s = w.replace(/ph/g, "f").replace(/ck/g, "k").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k")
    .replace(/q/g, "k").replace(/x/g, "ks").replace(/z/g, "s").replace(/v/g, "f").replace(/y/g, "i")
    .replace(/([^aeiou])h/g, "$1").replace(/(.)\1+/g, "$1");
  return s[0] + s.slice(1).replace(/[aeiouhw]/g, "");
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    prev = cur;
  }
  return prev[b.length];
}

function messageText(message) {
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message.filter((b) => b && b.type === "text").map((b) => b.text || "").join(" ");
  return "";
}

// Bounds that keep this far inside the free Workers plan's 10 ms CPU budget
// on any input: a long paste is read from its start and end only, and at most
// MAX_WORDS distinct words take part in sound/spelling matching.
const MAX_CHARS_HEAD = 3000;
const MAX_CHARS_TAIL = 1000;
const MAX_WORDS = 400;

const RANK = { exact: 3, sound: 2, spelling: 1 };

// A name's parts and their sound keys, kept between requests: the Worker
// isolate is reused, and the people list rarely changes, so a warm /chat call
// does no regex work per person at all. Bounded so it can't grow forever.
const NAME_CACHE = new Map();
function nameParts(name) {
  let v = NAME_CACHE.get(name);
  if (!v) {
    const parts = (norm(name).match(/[a-z]+/g) || []).filter((x) => x.length >= 2);
    v = { parts, keys: parts.map(soundKey) };
    if (NAME_CACHE.size >= 5000) NAME_CACHE.clear();
    NAME_CACHE.set(name, v);
  }
  return v;
}

// The message's distinct words, each with its sound key computed once, plus
// indexes so a name part is compared only with words that could match it.
function indexMessage(message) {
  let text = messageText(message);
  if (text.length > MAX_CHARS_HEAD + MAX_CHARS_TAIL) text = text.slice(0, MAX_CHARS_HEAD) + " " + text.slice(-MAX_CHARS_TAIL);
  const raw = String(text).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").match(/[A-Za-z]+/g) || [];
  const words = new Map(); // lower-case word -> { w, cap, key }
  const seq = raw.map((r) => r.toLowerCase()); // the words in order, for two-word phrases
  for (const r of raw) {
    const w = r.toLowerCase();
    const cap = r[0] !== w[0];
    const seen = words.get(w);
    if (seen) { seen.cap = seen.cap || cap; continue; }
    words.set(w, { w, cap, key: null });
  }
  const byKey = new Map();   // sound key -> [entry]
  const byFirst = new Map(); // first letter + length -> [entry]
  let fuzzy = 0;
  for (const e of words.values()) {
    if (e.w.length < 3 || STOP.has(e.w) || NAME_WORDS.has(e.w)) continue;
    if (++fuzzy > MAX_WORDS) break;
    e.key = soundKey(e.w);
    if (e.key.length >= 2) (byKey.get(e.key) || byKey.set(e.key, []).get(e.key)).push(e);
    const fk = e.w[0] + e.w.length;
    (byFirst.get(fk) || byFirst.set(fk, []).get(fk)).push(e);
  }
  return { words, byKey, byFirst, seq };
}

// The best word in the message for one part of a name, or null.
// A non-exact match on a short lower-case word ("card" for Carl, "nine" for
// Nina) is only "weak": it counts when another part of the same name matched
// exactly ("carle jung"), or when the word is capitalised ("Carle").
function bestWord(part, partKey, idx) {
  const exact = idx.words.get(part);
  if (exact && !NAME_WORDS.has(part) && !STOP.has(part)) return { word: part, kind: "exact", weak: false };
  if (part.length < 3) return null;
  let best = null;
  const consider = (e, kind) => {
    const weak = e.w.length <= 4 && !e.cap;
    if (!best || RANK[kind] > RANK[best.kind] || (RANK[kind] === RANK[best.kind] && best.weak && !weak)) best = { word: e.w, kind, weak };
  };
  for (const e of idx.byKey.get(partKey) || []) if (e.w !== part && Math.abs(e.w.length - part.length) <= 3) consider(e, "sound");
  const max = part.length >= 7 ? 2 : part.length >= 4 ? 1 : 0;
  for (let len = part.length - max; max && len <= part.length + max; len++) {
    for (const e of idx.byFirst.get(part[0] + len) || []) if (e.w !== part && editDistance(e.w, part) <= max) consider(e, "spelling");
  }
  return best;
}

// The message spells out the whole name, side by side. Checked before the
// word-by-word match, which skips everyday words ("max weller", "may lee").
function saysWholeName(parts, idx) {
  if (parts.length < 2 || !parts.every((w) => idx.words.has(w))) return false;
  return idx.seq.some((_, i) => parts.every((w, j) => idx.seq[i + j] === w));
}

/**
 * People the message probably means, when it does not name them exactly.
 * @param message  the latest user message (string or content blocks)
 * @param people   [{ name, tier }] from peopleHeadings()
 * @param notes    optional memory text: a two-word name the message shares with
 *                 the notes ("terry weller", written in a sibling list) is that
 *                 person, so nobody else is suggested for its words
 * @returns [{ name, tier, heard, how }] — how: "first" | "last" | "part" | "similar"; at most `max`
 */
export function findNameCandidates(message, people, { max = 5, notes = "" } = {}) {
  if (!Array.isArray(people)) return [];
  const idx = indexMessage(message);
  if (!idx.words.size) return [];
  const order = [...idx.words.keys()];
  const firstCounts = new Map();
  const parsed = people.map((p) => {
    const { parts, keys } = nameParts(p.name);
    if (parts[0]) firstCounts.set(parts[0], (firstCounts.get(parts[0]) || 0) + 1);
    return { ...p, parts, keys };
  });

  const out = [];
  const namedInFull = new Set(); // words of people the message names exactly
  for (const p of parsed) {
    if (!p.parts.length) continue;
    if (saysWholeName(p.parts, idx)) { p.parts.forEach((w) => namedInFull.add(w)); continue; }
    let hits = []; // { index, word, kind, weak }
    p.parts.forEach((part, index) => {
      const best = bestWord(part, p.keys[index], idx);
      if (best) hits.push({ index, ...best });
    });
    if (!hits.some((h) => h.kind === "exact")) hits = hits.filter((h) => !h.weak);
    if (!hits.length) continue;
    const allExact = hits.every((h) => h.kind === "exact");
    if (allExact && hits.length === p.parts.length) { hits.forEach((h) => namedInFull.add(h.word)); continue; } // named in full: nothing to point at
    let how;
    if (!allExact) how = "similar";
    else if (hits.length > 1) how = "part";
    else if (hits[0].index === 0) {
      if (firstCounts.get(p.parts[0]) > 1) continue; // shared first name: the static disambiguation list covers it
      how = "first";
    } else how = hits[0].index === p.parts.length - 1 ? "last" : "part";
    const heard = order.filter((w) => hits.some((h) => h.word === w)).join(" ");
    out.push({ name: p.name, tier: p.tier || "active", heard, how, matched: hits.length, exactWords: hits.filter((h) => h.kind === "exact").map((h) => h.word) });
  }

  // A one-word match whose neighbour in the message makes a name the notes
  // spell out ("terry weller" when Terry is written in Sam Weller's sibling list)
  // means that person, not the heading that shares one word with it.
  if (notes && out.some((c) => c.matched === 1 && c.how !== "similar")) {
    let lower = null;
    const inNotes = (phrase) => {
      if (lower === null) lower = String(notes).toLowerCase();
      for (let at = lower.indexOf(phrase); at !== -1 && at < lower.length; at = lower.indexOf(phrase, at + 1)) {
        const before = lower[at - 1], after = lower[at + phrase.length];
        if (!(before && /[a-z]/.test(before)) && !(after && /[a-z]/.test(after))) return true;
      }
      return false;
    };
    for (const c of out) {
      if (c.matched !== 1 || c.how === "similar") continue;
      const word = c.heard;
      const own = c.name.toLowerCase();
      let seen = 0;
      for (let i = 0; i < idx.seq.length && seen < 3; i++) {
        if (idx.seq[i] !== word) continue;
        seen++;
        for (const phrase of [i > 0 ? idx.seq[i - 1] + " " + word : "", i + 1 < idx.seq.length ? word + " " + idx.seq[i + 1] : ""]) {
          if (!phrase || own.includes(phrase)) continue;
          const other = phrase.split(" ").find((w) => w !== word);
          if (!other || other.length < 2 || STOP.has(other)) continue;
          if (inNotes(phrase)) { phrase.split(" ").forEach((w) => namedInFull.add(w)); }
        }
      }
    }
  }

  // Words already spent on someone named in full point at nobody else
  // ("Dana Reyes' neighbour" is not a question about Paul Reyes).
  const fresh = out.filter((c) => !c.heard.split(" ").every((w) => namedInFull.has(w)));
  out.length = 0; out.push(...fresh);
  // Someone matching more of the name beats someone matching one word of it
  // ("jason howel" means Jason Howell, not Angela Howel).
  const most = Math.max(0, ...out.map((c) => c.matched));
  let kept = most >= 2 ? out.filter((c) => c.matched >= 2) : out;
  // A word that is exactly someone's name is that person, not a sound-alike
  // of someone else ("tim" is Tim Baker, not Tom Riddle).
  const exactWords = new Set(kept.flatMap((c) => c.exactWords));
  kept = kept.filter((c) => !(c.how === "similar" && c.matched === 1 && c.heard.split(" ").every((w) => exactWords.has(w))));
  kept.sort((a, b) => b.matched - a.matched || (a.how === "similar") - (b.how === "similar"));
  return kept.slice(0, max).map(({ name, tier, heard, how }) => ({ name, tier, heard, how }));
}

/** `## Name` headings of a people file → [{ name, tier }] (emoji and a trailing "(note)" removed). */
export function peopleHeadings(text, tier = "active") {
  const out = [];
  for (const line of String(text || "").replace(/\r\n/g, "\n").split("\n")) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (!m) continue;
    const name = m[1].replace(/^[^\p{L}]+/u, "").replace(/\s*\(.*\)\s*$/, "").trim();
    if (name) out.push({ name, tier });
  }
  return out;
}

const HOW_TEXT = {
  first: "first name only",
  last: "last name only",
  part: "part of the name",
  similar: "similar spelling or sound",
};

/** The dynamic-prompt block for these candidates, or "" when there are none. */
export function formatNameHints(candidates) {
  if (!candidates || !candidates.length) return "";
  const lines = candidates.map((c) => `- "${c.heard}" → ${c.name}${c.tier === "archive" ? " (archived)" : ""} — ${HOW_TEXT[c.how] || HOW_TEXT.similar}`);
  return `NAME MATCHES FOR THIS MESSAGE (found by the app in people record headings — a lookup aid, not facts; treat each name below as found and follow the NAME MATCHING rule):\n${lines.join("\n")}`;
}

// ---- Save hint (v1.9.24) ----
//
// Asked to save a quote, Haiku asked who said it and then ignored how the
// existing quotes record was laid out, though the static prompt covers both.
// So the app finds the record that fits and puts its latest entry beside the
// message. Dynamic block only, like the name hints above.
const SAVE_WORDS = /(?<![\p{L}\p{M}])(?:save|add|keep|store|record|note|log|jot|write down|guarda\p{L}*|añad\p{L}*|agrega\p{L}*|anota\p{L}*|apunta\p{L}*|enregistre\p{L}*|ajoute\p{L}*|garde\p{L}*|sauvegarde\p{L}*|सहेज[\p{L}\p{M}]*|जोड़[\p{L}\p{M}]*|सेव|लिख[\p{L}\p{M}]*)(?![\p{L}\p{M}])/iu;
// Saves that have their own rules (a person's contact details, photos,
// mnemonics, reminders), and messages that only mention saving.
const NOT_A_NOTE = /\b(?:do not|don['’]?t|never|remember|remind|reminder|mnemonic|photos?|pictures?|images?|phone|number|e-?mail|address|birthday|loop|to-?do)\b|^\s*(?:do|does|did|what|when|where|who|whose|which|why|how|is|are|was|were)\b/i;
const HEADING_FILLER = new Set(("favorite favourite favorites favourites note list record collection entry thing stuff some more this that these those with from about into your mine save " +
  "store keep remember another please fragment reflection loop").split(" "));
const headingWords = (text) => new Set((String(text).toLowerCase().match(/[\p{L}\p{M}]{4,}/gu) || [])
  .map((w) => w.replace(/s$/, "")).filter((w) => !HEADING_FILLER.has(w)));
const plainText = (m) => typeof m.content === "string" ? m.content
  : Array.isArray(m.content) ? m.content.filter((b) => b && b.type === "text").map((b) => b.text || "").join("\n") : "";
// What was asked, without the text to be saved: up to the first quote mark, colon or blank line.
const askedFor = (text) => text.trim().slice(0, 300).split(/["“«:]|\n\s*\n/)[0];

function latestEntry(body) {
  const lines = body.map((l) => l.trimEnd());
  let at = -1;
  lines.forEach((l, i) => { if (/^\s*###\s/.test(l)) at = i; });
  const entry = (at >= 0 ? lines.slice(at) : lines.filter((l) => l.trim() && !/^\s*[-–]\s+Tags:/i.test(l)).slice(-4));
  return { headed: at >= 0, text: entry.join("\n").trim().split("\n").slice(0, 12).join("\n").slice(0, 500) };
}

/** @returns the hint, or "" unless a note is being saved that belongs in fragments or reflections. */
export function buildSaveHint(messages, files) {
  const list = (messages || []).filter(Boolean);
  let message = list[list.length - 1];
  if (!message || message.role !== "user") return "";
  if (!SAVE_WORDS.test(askedFor(plainText(message)))) {
    // The short answer to Claude's own question about a save ("It's from me").
    const answer = plainText(message);
    const question = list[list.length - 2];
    const before = list[list.length - 3];
    if (!question || !before || before.role !== "user" || answer.length > 200 || answer.includes("?") || !plainText(question).includes("?")) return "";
    message = before;
  }
  const text = plainText(message);
  const asked = askedFor(text);
  if (!SAVE_WORDS.test(asked) || NOT_A_NOTE.test(asked)) return "";
  if (Array.isArray(message.content) && message.content.some((b) => b && b.type !== "text")) return "";
  const titles = (name) => (files || []).filter((f) => f.name === name)
    .flatMap((f) => String(f.content || "").match(/^##[ \t]+.*$/gm) || []);
  const people = headingWords(titles("people.md").join(" "));
  const want = new Set([...headingWords(asked)].filter((w) => !people.has(w)));
  // A to-do list by that name comes first: loops have their own rules.
  if (titles("loops.md").some((t) => [...headingWords(t)].some((w) => want.has(w)))) return "";
  const found = [];
  for (const f of files || []) {
    if (f.name !== "fragments.md" && f.name !== "reflections.md") continue;
    for (const part of String(f.content || "").replace(/\r\n/g, "\n").split(/^##[ \t]+/m).slice(1)) {
      const [title, ...body] = part.split("\n");
      const score = [...headingWords(title)].filter((w) => want.has(w)).length;
      if (score) found.push({ file: f.name, title: title.trim(), body, score });
    }
  }
  const givenText = asked.length < text.trim().length;
  if (!found.length && !givenText) return "";
  found.sort((a, b) => b.score - a.score);
  let hint = "SAVE REQUEST: if you are being asked to save something, end THIS reply with the <memory-write> block. Ask nothing first (not who said it, not where it is from), except which person is meant or whether to reopen a closed loop. Do not write \"Saved\": the app asks for confirmation.";
  for (const r of found.slice(0, 2)) {
    const e = latestEntry(r.body);
    hint += `\n\nIf it belongs in the existing record "${r.title}" in ${r.file}, use patchMemoryFile on that record with ` +
      (e.headed ? `{"op":"append-lines","subsection":"<short title for the new entry>","lines":[...]}` : `{"op":"append-lines","lines":[...]}`) +
      ` and build the new entry with the same kinds of lines as its latest one, in the same order. Write a detail you were not given the way this record writes an unknown one, or leave it out. Its latest entry:\n${e.text}`;
  }
  return hint;
}
