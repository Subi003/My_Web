(() => {
  "use strict";
  window.comparisonSession={
    read(storage){try{const names=JSON.parse(storage.getItem("portfolio-comparison")||"[]");return Array.isArray(names)?names.filter(name=>typeof name==="string"):[];}catch{return [];}},
    write(storage,names){try{storage.setItem("portfolio-comparison",JSON.stringify([...names]));}catch{}}
  };
  window.togglePageSelection=(selected,projects)=>{
    const names=projects.map(p=>p.name);
    const remove=names.length>0&&names.every(name=>selected.has(name));
    names.forEach(name=>remove?selected.delete(name):selected.add(name));
  };
  window.renderComparisonSelection=(bar,projects,onRemove,onClear,onCompare)=>{
    bar.replaceChildren();if(!projects.length)return;
    const heading=document.createElement("strong");heading.textContent=projects.length+" selected";
    const list=document.createElement("ul");list.className="comparison-selection";
    projects.forEach(project=>{const item=document.createElement("li"),remove=document.createElement("button");remove.type="button";remove.textContent="Remove "+project.name;remove.addEventListener("click",()=>onRemove(project.name));item.append(remove);list.append(item);});
    const compare=document.createElement("button");compare.type="button";compare.textContent="Compare";compare.disabled=projects.length<2;compare.addEventListener("click",onCompare);
    const clear=document.createElement("button");clear.type="button";clear.textContent="Clear selection";clear.addEventListener("click",onClear);
    bar.append(heading,list,compare,clear);
  };
})();