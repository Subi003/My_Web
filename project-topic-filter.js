(() => {
  "use strict";
  window.createTopicFilter=onChange=>{
    const select=document.createElement("select");select.className="catalog-topic";select.setAttribute("aria-label","Filter projects by topic");
    let selected="";
    const topics=p=>Array.isArray(p.topics)?p.topics:[];
    function update(projects){
      const counts=new Map();
      projects.forEach(p=>new Set(topics(p)).forEach(t=>{if(t)counts.set(t,(counts.get(t)||0)+1);}));
      if(!counts.has(selected))selected="";
      select.replaceChildren();
      const all=document.createElement("option");all.value="";all.textContent="All topics";select.append(all);
      [...counts].sort(([a],[b])=>a.localeCompare(b)).forEach(([topic,count])=>{const option=document.createElement("option");option.value=topic;option.textContent=topic+" ("+count+")";select.append(option);});
      select.value=selected;
    }
    select.addEventListener("change",()=>{selected=select.value;onChange();});
    return {element:select,update,set(value){selected=typeof value==="string"?value:"";},matches:p=>!selected||topics(p).includes(selected),reset(){selected="";select.value="";}};
  };
})();