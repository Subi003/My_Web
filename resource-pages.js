(() => {
  "use strict";
  const root=document.querySelector("[data-resource-page]");
  if(!root)return;
  const items=[...root.querySelectorAll("[data-resource-item]")];
  const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
  if(items.length){
    const tools=make("div");tools.className="resource-tools";
    const search=make("input");search.type="search";search.placeholder="Search this page";search.setAttribute("aria-label","Search entries");
    const select=make("select");select.setAttribute("aria-label","Filter by category");
    const tags=[...new Set(items.flatMap(item=>(item.dataset.tags||"").split(",").map(t=>t.trim()).filter(Boolean)))].sort();
    ["All categories",...tags].forEach(tag=>{const option=make("option",tag);option.value=tag;select.append(option);});
    const reset=make("button","Clear");reset.type="button";
    const count=make("p");count.setAttribute("role","status");
    const update=()=>{const q=search.value.trim().toLowerCase();let shown=0;items.forEach(item=>{const tags=(item.dataset.tags||"").split(",").map(t=>t.trim());const visible=item.textContent.toLowerCase().includes(q)&&(select.value==="All categories"||tags.includes(select.value));item.hidden=!visible;if(visible)shown++;});count.textContent=shown+" of "+items.length+" entries";};
    search.addEventListener("input",update);select.addEventListener("change",update);reset.addEventListener("click",()=>{search.value="";select.selectedIndex=0;update();});
    tools.append(search,select,reset);root.insertBefore(tools,items[0].parentElement===root?items[0]:root.firstChild);tools.after(count);update();
    if(items.every(item=>item.tagName==="DETAILS")){
      const toggle=make("button","Expand all");toggle.type="button";let expanded=false;
      toggle.addEventListener("click",()=>{expanded=!expanded;items.filter(item=>!item.hidden).forEach(item=>item.open=expanded);toggle.textContent=expanded?"Collapse all":"Expand all";});tools.append(toggle);
    }
  }
  if(root.dataset.resourcePage==="accessibility"){
    const prefs=make("fieldset");prefs.className="resource-preferences";prefs.append(make("legend","Reading preferences"));
    const label=make("label","Text size ");const size=make("select");
    ["Default","Large","Extra large"].forEach(v=>{const o=make("option",v);o.value=v;size.append(o);});label.append(size);
    const contrast=make("label");const check=make("input");check.type="checkbox";contrast.append(check," Higher contrast");
    const apply=()=>{document.body.style.fontSize=({"Default":"1rem","Large":"1.2rem","Extra large":"1.4rem"})[size.value]||"1rem";document.body.classList.toggle("resource-contrast",check.checked);try{localStorage.setItem("resource-reading-preferences",JSON.stringify({size:size.value,contrast:check.checked}));}catch{}};
    try{const saved=JSON.parse(localStorage.getItem("resource-reading-preferences")||"{}");if(["Default","Large","Extra large"].includes(saved.size))size.value=saved.size;check.checked=!!saved.contrast;}catch{}
    size.addEventListener("change",apply);check.addEventListener("change",apply);prefs.append(label,contrast);root.append(prefs);apply();
  }
})();
