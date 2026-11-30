const themeKey = "portfolio-theme";
const root = document.documentElement;
const toggle = document.querySelector("[data-theme-toggle]");
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  root.dataset.theme = theme;
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(theme === "light"));
    toggle.querySelector("[aria-hidden]").textContent = theme === "light" ? "☀" : "☾";
  }
  if (themeColor) themeColor.content = theme === "light" ? "#f7f5ff" : "#10121a";
}

let savedTheme;
try { savedTheme = localStorage.getItem(themeKey); } catch { /* Storage may be unavailable. */ }
applyTheme(savedTheme === "light" ? "light" : "dark");
if (toggle) toggle.hidden = false;

toggle?.addEventListener("click", () => {
  const theme = root.dataset.theme === "light" ? "dark" : "light";
  applyTheme(theme);
  try { localStorage.setItem(themeKey, theme); } catch { /* Keep the choice for this page. */ }
});

window.addEventListener("storage", event => {
  if (event.key === themeKey) applyTheme(event.newValue === "light" ? "light" : "dark");
});


if (location.protocol !== "file:" && !location.pathname.startsWith("/admin") && "serviceWorker" in navigator) {
  const script = document.currentScript;
  navigator.serviceWorker.register(new URL("sw.js", script.src)).catch(error => {
    console.warn("Portfolio offline setup:", error.message);
  });
}