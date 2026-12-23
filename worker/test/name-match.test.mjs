import { test } from "node:test";
import assert from "node:assert/strict";
import { findNameCandidates, peopleHeadings, formatNameHints } from "../src/name-match.js";
import { buildDynamicPrompt } from "../src/system-prompt.js";

// v1.9.16: a deterministic look-up of people the message probably means —
// misspelled, sound-alike, or only part of the name — so the model can say
// "did you mean Jason Howell?" instead of "I don't have anyone named Jason".

const people = (...names) => names.map((name) => ({ name, tier: "active" }));
const found = (msg, list) => findNameCandidates(msg, list).map((c) => c.name);

test("misspelled surname finds the person, not someone sharing a surname", () => {
  const list = people("Jason Howell", "Jason Smith", "Angela Howel");
  const c = findNameCandidates("what's new with jason howel?", list);
  assert.deepEqual(c.map((x) => x.name), ["Jason Howell"]);
  assert.equal(c[0].how, "similar");
  assert.equal(c[0].heard, "jason howel");
});

test("a first name that is unique is that person", () => {
  const [c] = findNameCandidates("tell me about Tom", people("Tom Riddle", "Maria Lopez"));
  assert.equal(c.name, "Tom Riddle");
  assert.equal(c.how, "first");
});

test("a first name shared by two people is left to the disambiguation list", () => {
  assert.deepEqual(found("tell me about tom", people("Tom Riddle", "Tom Vance")), []);
});

test("the exact full name needs no hint", () => {
  assert.deepEqual(found("what do I know about Tom Riddle", people("Tom Riddle")), []);
});

test("a person named in full does not point at relatives sharing the surname", () => {
  assert.deepEqual(found("who is Dana Reyes' neighbour?", people("Dana Reyes", "Paul Reyes")), []);
});

test("sound-alike first names", () => {
  assert.deepEqual(found("how is stephen doing", people("Steven King")), ["Steven King"]);
  assert.deepEqual(found("kathryn's birthday?", people("Catherine Ng")), ["Catherine Ng"]);
  assert.deepEqual(found("did Jon call", people("John Park")), ["John Park"]);
  assert.deepEqual(found("philip's address", people("Phillip Ward")), ["Phillip Ward"]);
  assert.deepEqual(found("is shawn coming", people("Sean Murphy")), ["Sean Murphy"]);
});

test("names that are everyday words are ignored", () => {
  assert.deepEqual(found("I will mark it down in may and send the bill", people("Will Turner", "Mark Chu", "May Lin", "Bill Ortiz")), []);
});

test("ordinary words are not mistaken for similar names", () => {
  const list = people("Tess Ward", "Kate Morris", "Walt Nunez", "Mina Patel", "Dawson Lee");
  assert.deepEqual(found("tell me what you know about work, the man said it was late", list), []);
});

test("a short everyday word one letter off a short name is not that person", () => {
  const list = people("Carl Jung", "Bart Simms", "Nina Gold", "Cole Hart");
  assert.deepEqual(found("did I buy a birthday card for mom, and is the cafe near the barn? I need nine cold drinks", list), []);
});

test("a short name misspelled with a capital letter is still found", () => {
  assert.deepEqual(found("did Carle call me back?", people("Carl Jung")), ["Carl Jung"]);
  assert.deepEqual(found("what is carle jung up to", people("Carl Jung")), ["Carl Jung"]);
});

test("nobody close: no candidates", () => {
  assert.deepEqual(found("who is Xander Nobody?", people("Maria Lopez", "Tom Vance")), []);
});

test("a last name alone points to the person", () => {
  const [c] = findNameCandidates("what about Lopez?", people("Maria Lopez"));
  assert.equal(c.name, "Maria Lopez");
  assert.equal(c.how, "last");
});

test("an exact name for someone else wins over a sound-alike", () => {
  assert.deepEqual(found("did tim call", people("Tim Baker", "Tom Riddle")), ["Tim Baker"]);
});

test("archived people are labelled", () => {
  const [c] = findNameCandidates("jasn howell", [{ name: "Jason Howell", tier: "archive" }]);
  assert.equal(c.tier, "archive");
  assert.match(formatNameHints([c]), /Jason Howell \(archived\)/);
});

test("at most five candidates", () => {
  const list = people("Ann Lee", "Anna Cole", "Anne Fox", "Annie Ray", "Ana Diaz", "Anya Park", "Hannah Bell");
  assert.ok(findNameCandidates("is ann around", list).length <= 5);
});

test("a message given as content blocks is read", () => {
  const msg = [{ type: "text", text: "how is jason howel" }, { type: "image", source: {} }];
  assert.deepEqual(found(msg, people("Jason Howell")), ["Jason Howell"]);
});

test("headings are read from people.md, without emoji or a note in brackets", () => {
  const text = "# people.md\n\n## 👤 Tom Riddle (Dad)\n– Tags: family\n\n### Contact\n\n## Maria Lopez\n";
  assert.deepEqual(peopleHeadings(text, "active"), [{ name: "Tom Riddle", tier: "active" }, { name: "Maria Lopez", tier: "active" }]);
});

test("no candidates: no hint text, and the dynamic prompt is unchanged", () => {
  assert.equal(formatNameHints([]), "");
  const base = buildDynamicPrompt({ today: "2026-05-15", yesterday: "2026-05-14", brief: false });
  assert.equal(buildDynamicPrompt({ today: "2026-05-15", yesterday: "2026-05-14", brief: false, nameHints: "" }), base);
});

test("candidates are added to the dynamic prompt only", () => {
  const hints = formatNameHints(findNameCandidates("what's new with jason howel", people("Jason Howell")));
  assert.match(hints, /"jason howel" → Jason Howell/);
  const dyn = buildDynamicPrompt({ today: "2026-05-15", yesterday: "2026-05-14", brief: true, nameHints: hints });
  assert.ok(dyn.includes(hints));
});

test("fast enough for a free Workers plan, even on a long paste", () => {
  // 10 ms of CPU per request on the free plan, shared with everything else
  // /chat does. 300 people and a 5,000-word paste must stay far below it.
  const first = ["ann", "bob", "carl", "dana", "eli", "fay", "gus", "hal", "ida", "jon", "kim", "lou", "meg", "ned", "oli"];
  const last = ["smith", "jones", "brown", "garcia", "miller", "davis", "wilson", "moore", "taylor", "thomas", "jackson", "white", "harris", "martin", "lewis", "walker", "young", "allen", "king", "wright"];
  const list = [];
  for (let i = 0; i < 300; i++) list.push({ name: `${first[i % 15]}${i} ${last[i % 20]}${i}`, tier: "active" });
  const vocab = "alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey xray yankee zulu".split(" ");
  const words = [];
  for (let i = 0; i < 5000; i++) words.push(vocab[i % vocab.length] + (i % 700));
  const msg = words.join(" ");
  findNameCandidates(msg, list); // warm up
  // Fastest of several runs: the full suite runs test files in parallel, and
  // that load inflates wall-clock time without the matcher getting slower.
  let ms = Infinity;
  for (let i = 0; i < 9; i++) {
    const t0 = performance.now();
    findNameCandidates(msg, list);
    ms = Math.min(ms, performance.now() - t0);
  }
  assert.ok(ms < 3, `took ${ms.toFixed(1)} ms per call`);
});
