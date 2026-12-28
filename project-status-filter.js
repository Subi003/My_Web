(() => {
  "use strict";
  window.createStatusFilter=onChange=>{
    const select=document.createElement("select");select.className="catalog-status-filter";select.setAttribute("aria-label","Filter projects by status");
    let selected="";
    const status=p=>p.status||(p.archived?"Archived":"");
    function update(projects){
      const counts=new Map();projects.forEach(p=>{const value=status(p);if(value)counts.set(value,(counts.get(value)||0)+1);});
      if(!counts.has(selected))selected="";
      select.replaceChildren();
      [["","All statuses"],...[...counts].sort(([a],[b])=>a.localeCompare(b)).map(([value,count])=>[value,value+" ("+count+")"])].forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;select.append(option);});
      select.value=selected;
    }
    select.addEventListener("change",()=>{selected=select.value;onChange();});
    return {element:select,update,set(value){selected=typeof value==="string"?value:"";},matches:p=>!selected||status(p)===selected,reset(){selected="";select.value="";}};
  };
})();