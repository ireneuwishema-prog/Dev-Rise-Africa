const themeToggle = document.querySelector("#theme-toggle");
const rootElement = document.documentElement;
const storedTheme = localStorage.getItem("devrise-theme");

function applyTheme(theme) {
  rootElement.dataset.theme = theme;
  document.body.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "Light" : "Dark";
  }
  localStorage.setItem("devrise-theme", theme);
}

function initDarkMode() {
  const defaultTheme = storedTheme || "dark";
  applyTheme(defaultTheme);
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = rootElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
    });
  }
}

export { initDarkMode };