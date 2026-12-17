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


  const projectsTarget = document.getElementById("projects");
  if (projectsTarget) {
    const skip = document.createElement("a"); skip.href = "#projects"; skip.textContent = "Skip to projects";
    Object.assign(skip.style, { position:"fixed", top:"8px", left:"8px", zIndex:"1000", padding:"10px", background:"var(--panel)", color:"var(--text)", transform:"translateY(-150%)" });
    skip.addEventListener("focus", () => { skip.style.transform="translateY(0)"; });
    skip.addEventListener("blur", () => { skip.style.transform="translateY(-150%)"; });
    document.body.prepend(skip);
  }


  const contrast = document.createElement("button"); contrast.type="button"; contrast.className="theme-toggle"; contrast.textContent="High contrast"; contrast.setAttribute("aria-pressed","false");
  contrast.addEventListener("click",()=>{const on=document.body.dataset.highContrast!=="true";document.body.dataset.highContrast=String(on);contrast.setAttribute("aria-pressed",String(on));});
  button.after(contrast);
  const contrastStyle=document.createElement("style"); contrastStyle.textContent='body[data-high-contrast="true"] { --text:#fff; --muted:#e5e7eb; --line:rgba(255,255,255,.45); }'; document.head.append(contrastStyle);


  const scale=document.createElement("button"); scale.type="button"; scale.className="theme-toggle"; scale.textContent="Text size"; scale.setAttribute("aria-label","Increase text size");
  let scaleLevel=0; scale.addEventListener("click",()=>{scaleLevel=(scaleLevel+1)%3;document.documentElement.style.fontSize=["100%","112.5%","125%"][scaleLevel];scale.setAttribute("aria-label",scaleLevel===2?"Reset text size":"Increase text size");});
  button.after(scale);


  const printButton=document.createElement("button"); printButton.type="button"; printButton.className="theme-toggle"; printButton.textContent="Print / Save PDF"; printButton.addEventListener("click",()=>window.print());
  button.after(printButton);
  const printStyle=document.createElement("style"); printStyle.textContent='@media print { .theme-toggle, .project-filter-tools, .back-to-top, footer a[href="admin.html"] { display:none !important; } body { background:#fff !important; color:#111 !important; } .project-card { break-inside:avoid; box-shadow:none !important; } }'; document.head.append(printStyle);


  document.addEventListener("keydown",(event)=>{if(event.altKey||event.ctrlKey||event.metaKey)return;if(event.key.toLowerCase()==="t"&&document.activeElement?.tagName!=="INPUT"){event.preventDefault();button.click();}if(event.key==="/"&&document.activeElement?.tagName!=="INPUT"){const search=document.querySelector(".project-filter-search");if(search){event.preventDefault();search.focus();}}});

  applyTheme(readSavedTheme());
  button.addEventListener("click", () => {
    const currentIndex = themes.findIndex((theme) => theme.id === body.dataset.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    applyTheme(nextTheme.id, true);
  });
})();