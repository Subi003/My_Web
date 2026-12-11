(() => {
  "use strict";

  const themes = [
    { id: "editorial", color: "#f4f1e9" },
    { id: "ai-studio", color: "#050a18" },
    { id: "neo-brutalist", color: "#f1eedf" }
  ];
  const body = document.body;
  const select = document.getElementById("themeSelect");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (!select) return;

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
    select.value = theme.id;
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
  select.addEventListener("change", () => applyTheme(select.value, true));
})();