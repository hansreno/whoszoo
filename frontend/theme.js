// Appearance: dark (default), light, or whatever the device uses.
// Loaded in <head> of the app and the help pages so the page is never drawn in
// the wrong colours first. The colours themselves are in style.css, and in each
// help page's own <style>, under :root[data-theme="light"].
(() => {
  const KEY = "whoszoo_theme";
  const BAR = { dark: "#0a0f1e", light: "#f6f0e4" }; // the phone's top bar: --bg
  const root = document.documentElement;
  const device = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  let choice = "dark";
  try { choice = localStorage.getItem(KEY); } catch {}
  if (!["dark", "light", "auto"].includes(choice)) choice = "dark";

  function apply() {
    const theme = choice === "light" || (choice === "auto" && device && device.matches) ? "light" : "dark";
    root.dataset.theme = theme;
    const bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.content = BAR[theme];
    // The installed iPhone app draws white clock text over the page; on a light
    // page that is unreadable, so ask for the normal bar there.
    const ios = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (ios) ios.content = theme === "light" ? "default" : "black-translucent";
  }

  if (device && device.addEventListener) device.addEventListener("change", apply);
  window.whoszooTheme = {
    get: () => choice,
    set(next) {
      choice = next;
      try { localStorage.setItem(KEY, next); } catch {}
      apply();
    },
  };
  apply();
})();
