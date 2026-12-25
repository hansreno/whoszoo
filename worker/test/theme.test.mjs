import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadVoiceApp } from "./voice-harness/load.mjs";

// Light mode "Paper" (Hans's pick, 2026-12-25). Dark stays the default, even on
// a phone set to light; only the owner's own choice changes it.

const read = (f) => readFileSync(new URL(`../../frontend/${f}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const css = read("style.css").replace(/\/\*[\s\S]*?\*\//g, "");
const block = (src, sel) => {
  const at = src.indexOf(sel + " {");
  assert.ok(at >= 0, `${sel} exists`);
  return Object.fromEntries([...src.slice(at, src.indexOf("}", at)).matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};
const LIGHT = ':root[data-theme="light"]';
const HELP = ["help.html", "help.es.html", "help.fr.html", "help.hi.html", "support.html"];

const lum = (hex) => {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

async function boot({ saved, phone = "dark" } = {}) {
  const app = await loadVoiceApp({ device: "android", inputMode: "auto", storage: { whoszoo_welcomed: "1", ...(saved ? { whoszoo_theme: saved } : {}) } });
  const listeners = [];
  const media = { matches: phone === "light", addEventListener: (_, f) => listeners.push(f) };
  app.w.matchMedia = () => media;
  app.w.eval(read("theme.js")); // again, now that the phone's own setting is known
  app.phoneTurns = (to) => { media.matches = to === "light"; listeners.forEach((f) => f()); };
  app.theme = () => app.w.document.documentElement.dataset.theme;
  app.bar = () => app.w.document.querySelector('meta[name="theme-color"]').content;
  app.pick = (v) => { const s = app.w.document.getElementById("panel-theme"); s.value = v; s.dispatchEvent(new app.w.Event("change")); };
  return app;
}

test("dark is the default, even on a phone set to light", async () => {
  const app = await boot({ phone: "light" });
  try {
    assert.equal(app.theme(), "dark");
    assert.equal(app.w.document.getElementById("panel-theme").value, "dark");
    assert.equal(app.bar(), block(css, ":root").bg);
  } finally { app.close(); }
});

test("choosing Light changes the app at once, with the phone's top bar, and is remembered", async () => {
  const app = await boot();
  try {
    app.pick("light");
    assert.equal(app.theme(), "light");
    assert.equal(app.bar(), block(css, LIGHT).bg);
    assert.equal(app.w.localStorage.getItem("whoszoo_theme"), "light");
    app.pick("dark");
    assert.equal(app.theme(), "dark");
    assert.equal(app.bar(), block(css, ":root").bg);
  } finally { app.close(); }
  const again = await boot({ saved: "light" });
  try {
    assert.equal(again.theme(), "light");
    assert.equal(again.w.document.getElementById("panel-theme").value, "light");
  } finally { again.close(); }
});

test("Match my device follows it, also while the app is open", async () => {
  const app = await boot({ saved: "auto", phone: "light" });
  try {
    assert.equal(app.theme(), "light");
    app.phoneTurns("dark");
    assert.equal(app.theme(), "dark");
    app.pick("light");
    app.phoneTurns("dark");
    assert.equal(app.theme(), "light", "an own choice wins over the device");
  } finally { app.close(); }
});

test("a damaged or blocked setting means dark, never a broken page", async () => {
  const app = await boot({ saved: "banana" });
  try {
    assert.equal(app.theme(), "dark");
    assert.equal(app.w.document.getElementById("panel-theme").value, "dark");
    Object.defineProperty(app.w, "localStorage", { configurable: true, get() { throw new Error("blocked"); } });
    app.w.eval(read("theme.js"));
    assert.equal(app.theme(), "dark");
    app.w.whoszooTheme.set("light");
    assert.equal(app.theme(), "light", "still works for this visit");
  } finally { app.close(); }
});

test("the theme is set before anything is drawn: in <head>, after the bar colour, before the app", () => {
  for (const f of ["index.html", ...HELP]) {
    const html = read(f);
    const at = html.search(/<script src="theme\.js(\?v=[\d.]+)?"><\/script>/);
    assert.ok(at > 0 && at < html.indexOf("</head>"), f);
  }
  const html = read("index.html");
  assert.ok(html.indexOf('name="theme-color"') < html.indexOf("theme.js"));
});

test("light text is readable on every light background, and white on every filled button", () => {
  const t = block(css, LIGHT);
  for (const name of ["text", "text-dim", "accent", "green", "amber", "red", "cyan", "violet", "orange", "slate", "link", "link-hover", "blue-soft", "lavender", "red-soft"]) {
    for (const on of ["bg", "surface", "surface2"]) assert.ok(contrast(t[name], t[on]) >= 4.5, `${name} on ${on}: ${contrast(t[name], t[on]).toFixed(2)}`);
  }
  for (const fill of ["accent", "accent-dim", "red"]) assert.ok(contrast("#ffffff", t[fill]) >= 4.5, fill);
});

test("every colour with a dark value has a light one, and no text colour bypasses them", () => {
  const dark = block(css, ":root"), light = block(css, LIGHT);
  for (const k of Object.keys(dark)) if (!/^(radius|font)/.test(k)) assert.ok(light[k], `--${k} has a light value`);
  const raw = [...css.matchAll(/(?:^|[;{\s])color:\s*(#[0-9a-f]{3,8}|rgba?\([^v)]*\))/gim)].map((m) => m[1]).filter((c) => !/^#(fff|000)$/i.test(c) && !/^rgba\(255, 255, 255/.test(c));
  assert.deepEqual(raw, []);
  assert.doesNotMatch(css, /prefers-color-scheme/, "the phone's setting only counts through theme.js");
  assert.doesNotMatch(read("app.js"), /cssText = "[^"]*color:#/);
});

test("the help pages use the same light colours as the app", () => {
  const app = block(css, LIGHT);
  for (const f of HELP) {
    const page = block(read(f), LIGHT), dark = block(read(f), ":root");
    for (const k of Object.keys(dark)) if (!/^radius/.test(k)) assert.equal(page[k], app[k === "purple" ? "violet" : k], `${f} --${k}`);
    assert.doesNotMatch(read(f).split("<body")[1], /color:\s*#a78bfa/, f);
  }
});

test("in light, words meant to be read are not faded, and windows dim the page softly", async () => {
  const app = await boot({ saved: "light" });
  try {
    const d = app.w.document;
    const style = d.createElement("style");
    style.textContent = css;
    d.head.appendChild(style);
    app.w.eval('appendMessage("system", "Turn the archive on")');
    const faded = (sel) => app.w.getComputedStyle(d.querySelector(sel)).opacity;
    for (const sel of [".message.system", ".settings-label-hint", ".delete-modal-warning", ".backup-modal-warning"]) assert.equal(faded(sel), "1", sel);
    app.pick("dark");
    assert.equal(faded(".message.system"), "0.7", "dark is unchanged");
  } finally { app.close(); }
  const rule = css.match(/:root\[data-theme="light"\] :is\(([^)]*)\) \{ background: var\(--scrim\); \}/);
  assert.ok(rule, "a light rule for the backdrops");
  for (const sel of ["archive", "compact", "edit", "delete", "backup"]) assert.ok(rule[1].includes(`.${sel}-modal`), sel);
});
