(() => {
  "use strict";
  window.renderCatalogEmpty=(grid,hasFilters,onReset)=>{
    const box=document.createElement("div");box.className="catalog-empty-state";
    const message=document.createElement("p");message.textContent=hasFilters?"No projects match these filters. Try clearing them.":"No visible projects are available yet.";
    box.append(message);
    if(hasFilters){
      const reset=document.createElement("button");reset.type="button";reset.textContent="Clear all filters";reset.addEventListener("click",onReset);box.append(reset);
    }
    grid.append(box);
  };
})();