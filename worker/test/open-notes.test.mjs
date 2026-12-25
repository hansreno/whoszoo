import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { insertSection, appendLinesTo, patchMemoryFile, buildCompactPreviewPrompt, normKey } from "../src/worker.js";
import { buildSaveHint } from "../src/name-match.js";
import { buildStaticPrompt, buildDynamicPrompt } from "../src/system-prompt.js";
import { detectFormatViolations } from "../src/audit-detectors.js";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// The memory holds anything, not only people in the app's own template: a
// cruise log with a heading per port, a list of favourite quotes (Hans,
// 2026-12-24). Text someone gives the app to keep is kept as given.

function memory(files) {
  const store = new Map(Object.entries(files));
  return { store, env: { MEMORY: { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } } } };
}
const patch = async (files, filename, section, ops) => {
  const m = memory(files);
  const res = await patchMemoryFile(m.env, { filename, section, ops });
  return { res, text: m.store.get(filename) };
};

test("adding lines keeps repeated and blank lines that were already there", () => {
  const poem = ["### Song", "Row, row", "Merrily", "", "Life is a dream", "Merrily", ""];
  assert.deepEqual(appendLinesTo(poem, ["Merrily", "The end"]), ["### Song", "Row, row", "Merrily", "", "Life is a dream", "Merrily", "Merrily", "The end", ""]);
});

test("a fact that is already listed is still not listed twice", () => {
  assert.deepEqual(appendLinesTo(["### Family", "– Son: Theo"], ["– Son: Theo", "– Wife: Ann"]), ["### Family", "– Son: Theo", "– Wife: Ann"]);
  assert.deepEqual(appendLinesTo(["### Quotes", "Be kind.", "– Ann"], ["Be kind.", "– Ann"]), ["### Quotes", "Be kind.", "– Ann"]);
});

test("a second quote by the same person keeps its name line", () => {
  assert.deepEqual(appendLinesTo(["Be kind.", "– Ann"], ["", "Keep going.", "– Ann"]), ["Be kind.", "– Ann", "", "Keep going.", "– Ann"]);
});

test("a quote can be added to a plain fragment that has no headings", async () => {
  const md = "# fragments.md\n\n## Favourite Quotes\n– Tags: quotes\n\n\"Be kind.\" – Ann\n\n## Wifi\n– Tags: home\nAsk Joe\n";
  const { res, text } = await patch({ "fragments.md": md }, "fragments.md", "Favourite Quotes", [{ op: "append-lines", lines: ["\"Keep going.\" – Ben"] }]);
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(text, "# fragments.md\n\n## Favourite Quotes\n– Tags: quotes\n\n\"Be kind.\" – Ann\n\"Keep going.\" – Ben\n\n## Wifi\n– Tags: home\nAsk Joe\n");
});

test("lines with no heading go above the first heading of a sectioned fragment", async () => {
  const md = "## Alaska Cruise\n– Tags: cruise\nCabin 812\n\n### Juneau\nWhales\n\n### Skagway\nTrain\n";
  const { res, text } = await patch({ "fragments.md": md }, "fragments.md", "Alaska Cruise", [
    { op: "append-lines", lines: ["Table 14"] },
    { op: "append-lines", subsection: "Juneau", lines: ["Saw an eagle"] },
    { op: "append-lines", subsection: "Ketchikan", lines: ["Totem poles"] },
  ]);
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(text.trimEnd(), "## Alaska Cruise\n– Tags: cruise\nCabin 812\nTable 14\n\n### Juneau\nWhales\nSaw an eagle\n\n### Skagway\nTrain\n\n### Ketchikan\nTotem poles");
});

test("outside fragments, lines still need a heading to go under", async () => {
  const { res } = await patch({ "people.md": "## Ann Lee\n– Tags: family\n" }, "people.md", "Ann Lee", [{ op: "append-lines", lines: ["Likes tea"] }]);
  assert.equal(res.ok, false);
});

test("the memory check accepts names of any length and script", () => {
  const ok = ["Maria de la Cruz", "Juan Carlos García López", "राम शर्मा", "王伟", "Ludwig van Beethoven", "Sam Lee (neighbour)", "The Hendersons Next Door", "Dr. Ann O'Neil-Smith Jr."];
  assert.deepEqual(detectFormatViolations("people.md", ok.map((n) => `## ${n}\nbody`).join("\n")), []);
  assert.deepEqual(detectFormatViolations("people.md", "## broken header\n\n## 2026-01-01 – wrong\n\n## ???\n").map((f) => f.section), ["broken header", "2026-01-01 – wrong", "???"]);
});

test("Claude is told to keep given text as given, and that fragments are free-form", () => {
  const p = buildStaticPrompt({ userName: "Hans", ambiguousNames: [], memoryContext: "" });
  assert.doesNotMatch(p, /Fragments have NO subsections/);
  assert.match(p, /KEEP GIVEN TEXT AS GIVEN/);
  assert.match(p, /word for word/);
  assert.match(p, /heading per port/);
  assert.match(p, /Fragments can hold ANYTHING/);
  assert.match(p, /only examples, not a list of allowed kinds/);
  assert.match(p, /except on a fragments\.md or reflections\.md record that has no ### headings/);
});

test("shortening never rewords quotes, poems or lyrics", () => {
  const p = buildCompactPreviewPrompt({ file: "fragments.md", section: "Favourite Quotes", content: "## Favourite Quotes\n\"Be kind.\"", level: "high" });
  assert.match(p, /word for word/);
  assert.match(p, /applies at every compaction level/);
});

test("the save window keeps blank lines between paragraphs", async () => {
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_welcomed: "1" } });
  try {
    const lines = app.w.eval(`(() => {
      const p = { action: "patchMemoryFile", filename: "fragments.md", section: "Favourite Quotes", ops: [{ op: "append-lines", lines: ["", "One", "", "Two", ""] }] };
      showPreview(p);
      window.__label = previewContent.querySelector(".preview-edit-label").textContent;
      return JSON.stringify(collectEdits(p).ops[0].lines);
    })()`);
    assert.deepEqual(JSON.parse(lines), ["", "One", "", "Two"]);
    assert.equal(app.w.__label, "→ Favourite Quotes");
  } finally { app.close(); }
});

// A reply that hits the length limit stops mid-save. Before this the save
// window silently never opened and the raw save block was left in the bubble.
const cutReply = (v) => ({ responses: { "/chat": { stream: v, end: { cut: true } } } });
for (const [name, v] of [
  ["with a sentence first", 'Saving your log.\n<memory-write>{"action":"insertSection","section":"## Alaska'],
  ["with nothing but the save", '<memory-write>{"action":"insertSection","section":"## Alaska'],
]) {
  test(`a save cut off by the length limit says so, ${name}`, async () => {
    const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_welcomed: "1" }, fakes: cutReply(v) });
    try {
      app.w.document.getElementById("input").value = "Keep this log";
      await app.click("send-btn");
      await app.advance(1500);
      const shown = app.w.document.getElementById("messages").textContent;
      assert.match(shown, /cut off/);
      assert.match(shown, /two or three parts/);
      assert.doesNotMatch(shown, /memory-write|insertSection/);
      if (v.startsWith("Saving")) assert.match(shown, /Saving your log\./);
    } finally { app.close(); }
  });
}

test("the server reports a reply that hit the length limit, and only then", async () => {
  const { env } = memory({ "people.md": "## Ann Lee\nLikes tea", "reflections.md": "", "fragments.md": "", "loops.md": "" });
  Object.assign(env, { WORKER_KEY: "test-worker-key-123456", USER_NAME: "Hans", ANTHROPIC_API_KEY: "x" });
  env.MEMORY.delete = async () => {};
  env.MEMORY.list = async () => ({ keys: [], list_complete: true });
  const ctx = { waitUntil() {} };
  const call = (path, body, headers) => worker.fetch(new Request(`https://x.test${path}`, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) }), env, ctx);
  const setup = await (await call("/initPassword", { password: "a long enough passphrase" }, { "X-Worker-Key": env.WORKER_KEY })).json();
  assert.ok(setup.token, JSON.stringify(setup));
  const realFetch = globalThis.fetch;
  try {
    for (const [stop, cut] of [["max_tokens", true], ["end_turn", undefined]]) {
      globalThis.fetch = async () => new Response([
        { type: "content_block_delta", delta: { type: "text_delta", text: "Hello" } },
        { type: "message_delta", delta: { stop_reason: stop }, usage: { output_tokens: 1 } },
      ].map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""), { status: 200 });
      const res = await call("/chat", { messages: [{ role: "user", content: "hi" }] }, { "X-Session-Token": setup.token });
      const text = await res.text();
      const end = text.split("\n\n").filter(Boolean).map((l) => JSON.parse(l.slice(6))).find((e) => e.t === "z");
      assert.equal(end?.v, "Hello", text);
      assert.equal(end.cut, cut);
    }
  } finally { globalThis.fetch = realFetch; }
});

// A travel journal can live in Reflections just as well (Hans, 2026-12-24).
test("a travel journal in reflections can be added to, with or without headings", async () => {
  const md = "## 2026-06-10 – Alaska Cruise\nCabin 812\n\n### Juneau\nWhales\n";
  const { res, text } = await patch({ "reflections.md": md }, "reflections.md", "2026-06-10 – Alaska Cruise", [
    { op: "append-lines", lines: ["Table 14"] },
    { op: "append-lines", subsection: "Skagway", lines: ["Old train"] },
  ]);
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(text.trimEnd(), "## 2026-06-10 – Alaska Cruise\nCabin 812\nTable 14\n\n### Juneau\nWhales\n\n### Skagway\nOld train");
});

test("the memory check accepts a reflection titled without a date, and still catches a broken date", () => {
  assert.deepEqual(detectFormatViolations("reflections.md", "## Alaska Cruise\nbody\n## 2026 Cruise\nbody\n## 2026-06-10 – Juneau\nbody"), []);
  assert.equal(detectFormatViolations("reflections.md", "## 2026-6-1 Juneau\nbody").length, 1);
});

test("Claude lets the owner choose the file, for a travel log or anything else", () => {
  const p = buildStaticPrompt({ userName: "Hans", ambiguousNames: [], memoryContext: "" });
  assert.match(p, /the file Hans names, or the one where they already keep that kind of thing, always wins/);
  assert.doesNotMatch(p, /Reflections have NO subsections|personal journals only|personal writing only/);
});

test("every one-line example Claude is given for adding to a record is valid JSON", () => {
  const p = buildStaticPrompt({ userName: "Hans", ambiguousNames: [], memoryContext: "" });
  const examples = p.match(/\{"op":.*?\}(?=[^\]},]|$)/gm) || [];
  assert.ok(examples.length >= 5, `found ${examples.length}`);
  for (const e of examples) assert.doesNotThrow(() => JSON.parse(e), e);
});

// Hans's phone, 2026-12-24: "Save this quote" ended in "Couldn't save: Section
// already exists: ## Favorite Quotes". Saving to a collection that is already
// there adds to it.
const insert = async (before, section, filename = "fragments.md") => {
  const m = memory({ [filename]: before });
  return { res: await insertSection(m.env, { filename, section, ifExists: "error" }), text: m.store.get(filename) };
};
const QUOTES = '# fragments.md\n\n## Favorite Quotes\n– Tags: quotes\n"Be kind." – Ann Lee\n\n## Wifi\nPinecone\n';

test("a quote sent as a new record joins the collection that already exists", async () => {
  const { res, text } = await insert(QUOTES, '## Favorite Quotes\n– Tags: quotes, life\n"Finish the little things." – Hans');
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(text, '# fragments.md\n\n## Favorite Quotes\n– Tags: quotes, life\n"Be kind." – Ann Lee\n"Finish the little things." – Hans\n\n## Wifi\nPinecone\n');
});

test("sending the whole collection back with one more adds only the new one", async () => {
  const { text } = await insert(QUOTES, '## Favorite Quotes\n– Tags: quotes\n"Be kind." – Ann Lee\n"Keep going." – Ben');
  assert.equal(text.match(/Be kind/g).length, 1);
  assert.match(text, /Ann Lee\n"Keep going\." – Ben\n/);
});

test("the blank line between entries is kept when a collection uses one", async () => {
  const { text } = await insert('## Favorite Quotes\n"One."\n\n"Two."\n', '## Favorite Quotes\n"Three."');
  assert.equal(text.trimEnd(), '## Favorite Quotes\n"One."\n\n"Two."\n\n"Three."');
});

test("a new stop joins an existing trip in reflections under its own heading", async () => {
  const { res, text } = await insert("## Alaska Cruise\nCabin 812\n\n### Juneau\nWhales\n", "## Alaska Cruise\n\n### Skagway\nOld train\n\n### Juneau\nAn eagle", "reflections.md");
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(text.trimEnd(), "## Alaska Cruise\nCabin 812\n\n### Juneau\nWhales\nAn eagle\n\n### Skagway\nOld train");
});

test("the next record keeps its blank line when a heading is added above it", async () => {
  const { text } = await insert("## Trip\n### Juneau\nWhales\n\n## Wifi\nPinecone\n", "## Trip\n### Skagway\nTrain");
  assert.equal(text, "## Trip\n### Juneau\nWhales\n\n### Skagway\nTrain\n\n## Wifi\nPinecone\n");
});

test("a second person with the same name is still refused", async () => {
  const { res, text } = await insert("## Ann Lee\nLikes tea\n", "## Ann Lee\nLikes coffee", "people.md");
  assert.equal(res.ok, false);
  assert.equal(text, "## Ann Lee\nLikes tea\n");
});

test("Claude is told to check for an existing collection and not to ask who said a quote", () => {
  const p = buildStaticPrompt({ userName: "Hans", ambiguousNames: [], memoryContext: "" });
  assert.match(p, /never insertSection for a heading that already exists/);
  assert.match(p, /Do not ask who said it/);
});

test("a heading inside another record is not mistaken for the record itself", async () => {
  const { res, text } = await insert("## Reading List\n### Favorite Quotes\n- One\n", "## Favorite Quotes\n- Two");
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(text, "## Reading List\n### Favorite Quotes\n- One\n\n## Favorite Quotes\n- Two\n");
});

// Hans's phone, 2026-12-24: the quote was saved, but not the way his record is
// built (a ### heading per quote with Quote / Attribution / Tags lines), after
// two needless questions. The app now finds the record and shows its layout.
const COLLECTION = { name: "fragments.md", content: '## Wifi\nPinecone\n\n## Favorite Quotes\n– Tags: wisdom\n\n### Early bird\n– Quote: "Rise."\n– Attribution: Ann\n\n### Jack of all trades\n– Quote: "Jack of all trades."\n– Attribution: Unknown\n– Tags: growth\n' };
const user = (content) => ({ role: "user", content });

test("saving a quote points Claude at the existing record and shows its latest entry", () => {
  const h = buildSaveHint([user("Save this quote\n\n“Life gets simpler.”")], [COLLECTION]);
  assert.match(h, /"Favorite Quotes" in fragments\.md/);
  assert.match(h, /### Jack of all trades\n– Quote: "Jack of all trades\."\n– Attribution: Unknown\n– Tags: growth/);
  assert.doesNotMatch(h, /Early bird|Pinecone/);
  assert.match(h, /"subsection"/);
  assert.match(h, /Ask nothing first/);
  assert.ok(buildDynamicPrompt({ today: "2026-12-24", yesterday: "2026-12-23", brief: false, saveHint: h }).includes(h));
});

test("the hint is still there on the answer to a question", () => {
  const h = buildSaveHint([user("Save this quote: “Life gets simpler.”"), { role: "assistant", content: "Who said it?" }, user("It's from me")], [COLLECTION]);
  assert.match(h, /"Favorite Quotes"/);
});

test("a plain list shows its last lines and needs no heading", () => {
  const h = buildSaveHint([user([{ type: "text", text: "add to my favourite jokes" }])], [{ name: "fragments.md", content: "## Jokes\n- One\n- Two\n" }]);
  assert.match(h, /"Jokes" in fragments\.md/);
  assert.match(h, /- One\n- Two/);
  assert.doesNotMatch(h, /"subsection"/);
});

test("words inside the saved text do not pick the record, and questions get no hint", () => {
  assert.doesNotMatch(buildSaveHint([user("Save this quote: “Check the wifi.”")], [COLLECTION]), /Pinecone/);
  assert.equal(buildSaveHint([user("What are my favorite quotes?")], [COLLECTION]), "");
  assert.equal(buildSaveHint([], []), "");
});

test("a save reply shows no stray code and never claims it is saved already", async () => {
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_welcomed: "1" } });
  try {
    const parse = (raw) => JSON.parse(app.w.eval(`JSON.stringify(parseResponse(${JSON.stringify(raw)}))`));
    const block = '<memory-write>{"action":"insertSection","filename":"fragments.md","section":"## X\\ny"}</memory-write>';
    const r = parse(`<function_call>\n${block}\n\`\`\`\n\nSaved.`);
    assert.equal(r.writeProposals.length, 1);
    assert.equal(r.text, "");
    assert.equal(parse(`Adding it to your quotes.\n${block}`).text, "Adding it to your quotes.");
    assert.equal(parse("Saved.").text, "Saved.");
  } finally { app.close(); }
});

test("the save hint stays out of everything that is not a note for that record", () => {
  const files = [COLLECTION,
    { name: "reflections.md", content: "## 2026-03-01 – Dana's Birthday Party\nCake\n\n## Costco Trip\nLong line\n" },
    { name: "people.md", content: "## Dana Reyes\n### Contact\n" }, { name: "loops.md", content: "## 2026-12-01 – Costco Shopping\n– [ ] Milk\n" }];
  const none = (...msgs) => assert.equal(buildSaveHint(msgs, files), "", JSON.stringify(msgs.at(-1).content));
  const saved = [user("Save this quote: “Life gets simpler.”"), { role: "assistant", content: "Adding it to your quotes." }];
  none(...saved, user("What's Dana's job?"));
  none(...saved, user("thanks"));
  none(user("Save this quote: “Hm.”"), { role: "assistant", content: "Who said it?" }, user("Who is Dana?"));
  none(user("Add Dana's new number, 555-0142"));
  none(user("Add to Dana's record that she likes cake"));
  none(user("Do you remember the quote record I saved?"));
  none(user("Don't save that quote"));
  none(user("Keep it short"));
  none(user("Remember to call about the wifi"));
  none(user("Add eggs to the Costco list"));
  none(user("Save this photo to Favorite Quotes"));
  none(user([{ type: "text", text: "Save this to my quotes" }, { type: "image", source: {} }]));
  none(user("Save this as Dana's mnemonic exactly as written: “wifi”"));
});

test("text given to keep is never held up by questions, even with no record for it yet", () => {
  const h = buildSaveHint([user("Save this poem:\n\nRoses are red")], [COLLECTION]);
  assert.match(h, /Ask nothing first/);
  assert.doesNotMatch(h, /existing record/);
});

test("words after a colon are the text to save, not a clue to the record", () => {
  const h = buildSaveHint([user("Save this: the wifi of life is patience")], [COLLECTION]);
  assert.match(h, /Ask nothing first/);
  assert.doesNotMatch(h, /Pinecone/);
});

test("tags are kept when only an entry inside the record has its own", async () => {
  const { text } = await insert("## Trip\n### Juneau\n– Tags: whales\n", "## Trip\n– Tags: alaska\nCabin 812");
  assert.match(text, /– Tags: alaska/);
  assert.match(text, /### Juneau\n– Tags: whales/);
});

// The save window said NEW RECORD even when the text was about to be added to
// a record that already exists.
const saveApp = async (file, text, lang = "en") => {
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_welcomed: "1", whoszoo_lang: lang }, fakes: { responses: {
    [`/getMemoryFile?filename=${file}`]: { status: 200, body: text, type: "text/plain" },
    "/insertSection": { status: 200, body: { ok: true, merged: true } },
  } } });
  app.propose = async (section, extra = {}) => {
    app.w.__p = { action: "insertSection", filename: file, section, ...extra };
    app.w.eval("pendingWrite = window.__p; showPreview(pendingWrite)");
    await app.advance(500);
  };
  app.heading = () => app.w.document.querySelector(".preview-title");
  return app;
};

test("the save window says ADD TO, with the record's own title, when it already exists", async () => {
  const app = await saveApp("fragments.md", QUOTES);
  try {
    await app.propose('## favorite quotes\n"Keep going."');
    assert.equal(app.heading().textContent, "ADD TO → fragments.md › Favorite Quotes");
    assert.ok(app.heading().classList.contains("preview-title-update"));
    await app.propose("## Garden\nTomatoes");
    assert.equal(app.heading().textContent, "NEW RECORD → fragments.md");
    assert.ok(app.heading().classList.contains("preview-title-new"));
  } finally { app.close(); }
});

test("changing the title in the save window changes what it says", async () => {
  const app = await saveApp("fragments.md", QUOTES);
  try {
    await app.propose('## Favorite Quotes\n"Keep going."');
    const ta = app.w.document.querySelector("#preview-content textarea");
    const type = (v) => { ta.value = v; ta.dispatchEvent(new app.w.Event("input", { bubbles: true })); };
    type('## Work Quotes\n"Keep going."');
    assert.equal(app.heading().textContent, "NEW RECORD → fragments.md");
    type('## Wifi\nx');
    assert.equal(app.heading().textContent, "ADD TO → fragments.md › Wifi");
  } finally { app.close(); }
});

test("a slow check of one save never relabels the next one", async () => {
  const app = await saveApp("fragments.md", QUOTES);
  try {
    app.w.eval(`showPreview({ action: "insertSection", filename: "fragments.md", section: "## Favorite Quotes\\nx" });
      showPreview({ action: "patchMemoryFile", filename: "loops.md", section: "Fence", ops: [] })`);
    await app.advance(500);
    assert.equal(app.heading().textContent, "UPDATE → loops.md › Fence");
  } finally { app.close(); }
});

test("a finished loop says it will be reopened; a person of the same name is not an add", async () => {
  const loops = await saveApp("loops.md", "## 2026-01-01 – Fence\n– Status: Closed\n\n## 2026-01-02 – Gate\n– Status: Open\n");
  try {
    await loops.propose("## 2026-01-01 – Fence\n– [ ] paint");
    assert.equal(loops.heading().textContent, "REOPEN LOOP → loops.md");
    await loops.propose("## 2026-01-02 – Gate\n– [ ] paint");
    assert.equal(loops.heading().textContent, "NEW RECORD → loops.md");
  } finally { loops.close(); }
  const people = await saveApp("people.md", "## Ann Lee\nLikes tea\n");
  try {
    await people.propose("## Ann Lee\nLikes coffee");
    assert.equal(people.heading().textContent, "NEW RECORD → people.md");
  } finally { people.close(); }
});

test("a save that joined a record spelled a little differently is confirmed as saved", async () => {
  const app = await saveApp("fragments.md", QUOTES);
  try {
    await app.propose('## favorite quotes\n"Keep going."');
    await app.click("preview-confirm");
    await app.advance(1500);
    const shown = app.w.document.getElementById("messages").textContent;
    assert.match(shown, /Saved confirmed/);
    assert.doesNotMatch(shown, /not yet visible/);
  } finally { app.close(); }
});

test("a new Hindi note is its own record, and joins only a record of the same name", async () => {
  const md = "## मेरे उद्धरण\nपहला\n";
  const a = await insert(md, "## वाईफ़ाई\nपासवर्ड");
  assert.ok(a.res.ok && !a.res.merged, JSON.stringify(a.res));
  assert.equal(a.text, "## मेरे उद्धरण\nपहला\n\n## वाईफ़ाई\nपासवर्ड\n");
  const b = await insert(md, "## मेरे उद्धरण\nदूसरा");
  assert.equal(b.text.trimEnd(), "## मेरे उद्धरण\nपहला\nदूसरा");
});

test("lines for one Hindi heading inside a record do not land under another", async () => {
  const { text } = await patch({ "fragments.md": "## Trip\n### दिल्ली\nकिला\n" }, "fragments.md", "Trip", [{ op: "append-lines", subsection: "आगरा", lines: ["ताज"] }]);
  assert.equal(text.trimEnd(), "## Trip\n### दिल्ली\nकिला\n\n### आगरा\nताज");
});

test("the app folds titles exactly as the worker does", async () => {
  const app = await loadVoiceApp({ device: "desktop", inputMode: "auto", storage: { whoszoo_welcomed: "1" } });
  try {
    for (const s of ["Dana-Lee", "Élodie Marsh", "मेरे उद्धरण", "वाईफ़ाई", "김민수", "がき", "❤️ Quotes", "???", "🎵", "  ", "Øystein", "a_b 2"]) {
      app.w.__s = s;
      assert.equal(app.w.eval("titleKey(window.__s)"), normKey(s), s);
    }
    app.w.__s = "किताब";
    assert.ok(app.w.eval('validateCompactEdit("## दूसरा नाम\\nbody", window.__s, "")'), "a changed Hindi title is noticed");
    assert.equal(app.w.eval('validateCompactEdit("## किताब\\nbody", window.__s, "")'), null);
  } finally { app.close(); }
});

test("the save window tells Hindi titles apart", async () => {
  const app = await saveApp("fragments.md", "## मेरे उद्धरण\nपहला\n");
  try {
    await app.propose("## वाईफ़ाई\nपासवर्ड");
    assert.equal(app.heading().textContent, "NEW RECORD → fragments.md");
    await app.propose("## मेरे उद्धरण\nदूसरा");
    assert.equal(app.heading().textContent, "ADD TO → fragments.md › मेरे उद्धरण");
  } finally { app.close(); }
});

test("a person saved in two scripts is not saved twice; a note is not merged on half a title", async () => {
  const a = await insert("## Ravi (रवि)\nLikes tea\n", "## Ravi\nLikes coffee", "people.md");
  assert.equal(a.res.ok, false);
  assert.match(a.res.error, /already exists/);
  const b = await insert("## Trip दिल्ली\nFort\n", "## Trip\nPacking list");
  assert.ok(b.res.ok && !b.res.merged, JSON.stringify(b.res));
  assert.equal(b.text, "## Trip दिल्ली\nFort\n\n## Trip\nPacking list\n");
});

test("only a loop can be reopened: any other existing record is never written twice", async () => {
  for (const [file, md, section] of [["people.md", "## Ravi (रवि)\nLikes tea\n", "## Ravi\nCoffee"], ["people.md", "## Ann Lee\nLikes tea\n", "## Ann Lee\nCoffee"]]) {
    const m = memory({ [file]: md });
    const res = await insertSection(m.env, { filename: file, section, ifExists: "reopen" });
    assert.equal(res.ok, false);
    assert.equal(m.store.get(file), md);
  }
});
