(() => {
  "use strict";

  const themes = [
    { id: "editorial", label: "Editorial", color: "#f4f1e9" },
    { id: "ai-studio", label: "AI Studio", color: "#07111f" },
    { id: "neo-brutalist", label: "Neo-brutalist", color: "#f1eedf" }
  ];
  const body = document.body;
  const button = document.getElementById("themeToggle");
  const name = document.getElementById("themeName");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (!button || !name) return;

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
    name.textContent = theme.label;
    button.setAttribute("aria-label", `Theme. Current design: ${theme.label}. Activate to switch.`);
    if (themeColor) themeColor.content = theme.color;
    if (save) {
      try {
        window.localStorage.setItem("portfolio-theme", theme.id);
      } catch {
        // The selected theme still works for this page when storage is unavailable.
      }
    }
  }

  applyTheme(readSavedTheme());
  button.addEventListener("click", () => {
    const current = themes.findIndex((theme) => theme.id === body.dataset.theme);
    applyTheme(themes[(current + 1) % themes.length].id, true);
  });
})();