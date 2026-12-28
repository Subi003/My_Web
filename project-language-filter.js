(() => {
  "use strict";
  window.createLanguageFilter=onChange=>{
    const select=document.createElement("select");select.className="catalog-language";select.setAttribute("aria-label","Filter projects by language");
    let selected="";
    function update(projects){
      const languages=[...new Set(projects.map(p=>p.language).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
      if(!languages.includes(selected))selected="";
      select.replaceChildren();
      [["","All languages"],...languages.map(lang=>[lang,lang])].forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;select.append(option);});
      select.value=selected;
    }
    select.addEventListener("change",()=>{selected=select.value;onChange();});
    return {element:select,update,set(value){selected=typeof value==="string"?value:"";},matches:project=>!selected||project.language===selected,reset(){selected="";select.value="";}};
  };
})();