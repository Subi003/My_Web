(() => {
  "use strict";
  window.attachCatalogSearchHistory=(input,container)=>{
    const key="portfolio-recent-searches";
    let recent=[];
    try{const saved=JSON.parse(sessionStorage.getItem(key)||"[]");if(Array.isArray(saved))recent=saved.filter(v=>typeof v==="string").slice(0,5);}catch{}
    const list=document.createElement("datalist");list.id="catalogRecentSearches";input.setAttribute("list",list.id);
    const clear=document.createElement("button");clear.type="button";clear.className="clear-search-history";clear.textContent="Clear recent searches";
    const render=()=>{list.replaceChildren(...recent.map(value=>{const option=document.createElement("option");option.value=value;return option;}));clear.hidden=!recent.length;};
    const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(recent));}catch{}render();};
    input.addEventListener("keydown",event=>{if(event.key!=="Enter")return;const value=input.value.trim();if(!value)return;recent=[value,...recent.filter(v=>v.toLowerCase()!==value.toLowerCase())].slice(0,5);save();});
    clear.addEventListener("click",()=>{recent=[];save();input.focus();});
    container.append(list,clear);render();
  };
})();