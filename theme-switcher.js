(() => {
  "use strict";

  const themes = [
    { id: "editorial", name: "Editorial", color: "#f4f1e9" },
    { id: "ai-studio", name: "AI Studio", color: "#050a18" },
    { id: "neo-brutalist", name: "Neo-brutalist", color: "#f1eedf" }
  ];
  const body = document.body;
  const button = document.getElementById("themeToggle");
  const themeName = document.getElementById("themeName");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (!button) return;

  function readSavedTheme() {
    try {
      const saved = window.localStorage.getItem("portfolio-theme");
      return themes.some((theme) => theme.id === saved) ? saved : "ai-studio";
    } catch {
      return "ai-studio";
    }
  }

  function applyTheme(id, save = false) {
    const theme = themes.find((item) => item.id === id) || themes[1];
    body.dataset.theme = theme.id;
    if (themeName) themeName.textContent = theme.name;
    button.setAttribute("aria-label", `Theme: ${theme.name}. Activate to switch theme.`);
    if (themeColor) themeColor.content = theme.color;
    if (save) {
      try {
        window.localStorage.setItem("portfolio-theme", theme.id);
      } catch {
        // The selected theme remains active for this page if storage is unavailable.
      }
    }
  }

  applyTheme(readSavedTheme());
  button.addEventListener("click", () => {
    const currentIndex = themes.findIndex((theme) => theme.id === body.dataset.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    applyTheme(nextTheme.id, true);
  });
})();