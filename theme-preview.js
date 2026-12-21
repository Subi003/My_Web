(() => {
  "use strict";
  const buttons=[...document.querySelectorAll("button[data-theme]")];
  const status=document.getElementById("themeStatus");
  let selected="ai-studio";
  try{const saved=localStorage.getItem("portfolio-theme");if(buttons.some(b=>b.dataset.theme===saved))selected=saved;}catch{}
  const update=()=>buttons.forEach(b=>{const active=b.dataset.theme===selected;b.hidden=false;b.setAttribute("aria-pressed",String(active));b.textContent=active?"Selected": "Use "+({editorial:"Editorial","ai-studio":"AI Studio","neo-brutalist":"Neo-brutalist"})[b.dataset.theme];});
  buttons.forEach(b=>b.addEventListener("click",()=>{selected=b.dataset.theme;try{localStorage.setItem("portfolio-theme",selected);status.textContent="Theme saved. Return to the portfolio to see it.";}catch{status.textContent="Theme preference could not be saved on this device.";}update();}));
  update();
})();
