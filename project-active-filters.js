(() => {
  "use strict";
  window.createActiveFilters=container=>{
    const region=document.createElement("div");region.className="active-catalog-filters";region.setAttribute("aria-label","Active catalog filters");container.after(region);
    return filters=>{
      region.replaceChildren();region.hidden=!filters.length;
      filters.forEach(({label,remove})=>{
        const button=document.createElement("button");button.type="button";button.textContent=label+" ×";button.setAttribute("aria-label","Remove "+label+" filter");
        button.addEventListener("click",()=>{remove();(region.querySelector("button")||container.querySelector("input"))?.focus();});region.append(button);
      });
    };
  };
})();