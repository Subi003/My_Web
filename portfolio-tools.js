(() => {
  "use strict";
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
  const favorites=new Set(Array.isArray(read("portfolio-favorites",[]))?read("portfolio-favorites",[]):[]);
  const notes=read("portfolio-project-notes",{});
  const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
  const style=make("style");
  style.textContent=".portfolio-personal{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.portfolio-note{display:block;width:100%;min-height:5em;margin-top:8px}.portfolio-pages{display:flex;gap:10px;align-items:center;justify-content:center;margin:16px 0}.case-progress{position:fixed;top:0;left:0;height:4px;background:#4ec8ff;z-index:9999;pointer-events:none}.case-reading-tools{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0}.case-section-nav{display:flex;justify-content:space-between;gap:12px;margin:20px 0}@media print{.case-progress,.case-reading-tools,.case-section-nav,.case-study-toc,button,nav{display:none!important}body.case-study-page{background:white!important;color:black!important}body.case-study-page *{color:black!important;box-shadow:none!important;text-shadow:none!important}}";
  document.head.append(style);
  window.portfolioTools={
    isFavorite:name=>favorites.has(name),
    addCard:(card,project)=>{
      const row=make("div");row.className="portfolio-personal";
      const button=make("button");button.type="button";
      const refresh=()=>{button.textContent=favorites.has(project.name)?"Remove favorite":"Save favorite";button.setAttribute("aria-pressed",String(favorites.has(project.name)));};
      refresh();button.addEventListener("click",()=>{if(favorites.has(project.name))favorites.delete(project.name);else favorites.add(project.name);write("portfolio-favorites",[...favorites]);refresh();window.dispatchEvent(new Event("portfolio:favorites-changed"));});
      const detail=make("details");detail.append(make("summary","Personal notes"));
      const label=make("label","Notes saved in this browser");const input=make("textarea");input.className="portfolio-note";input.maxLength=2000;input.value=typeof notes[project.name]==="string"?notes[project.name]:"";label.append(input);input.addEventListener("input",()=>{notes[project.name]=input.value;write("portfolio-project-notes",notes);});detail.append(label);row.append(button,detail);card.append(row);
    }
  };
  document.addEventListener("DOMContentLoaded",()=>{
    if(!document.body.classList.contains("case-study-page"))return;
    const main=document.querySelector(".container")||document.body;
    const headings=[...main.querySelectorAll("h3")].filter(h=>["Challenge","Solution","Process","Impact"].includes(h.textContent.trim()));
    const tools=make("div");tools.className="case-reading-tools";
    const print=make("button","Print case study");print.type="button";print.addEventListener("click",()=>window.print());tools.append(print);
    const fontLabel=make("label","Reading size ");
    const font=make("select");[["normal","Normal"],["large","Large"],["larger","Extra large"]].forEach(([value,label])=>{const option=make("option",label);option.value=value;font.append(option);});
    const applySize=()=>{main.style.fontSize=({normal:"",large:"1.15rem",larger:"1.3rem"})[font.value]||"";};
    const savedSize=read("portfolio-reading-size","normal");font.value=["normal","large","larger"].includes(savedSize)?savedSize:"normal";applySize();
    font.addEventListener("change",()=>{applySize();write("portfolio-reading-size",font.value);});fontLabel.append(font);tools.append(fontLabel);
    const resume=make("button","Resume reading");resume.type="button";
    const getSection=()=>{const id=read("portfolio-reading-section","");return headings.find(h=>h.id===id);};
    resume.hidden=!getSection();resume.addEventListener("click",()=>getSection()?.scrollIntoView({behavior:"smooth"}));tools.append(resume);
    const top=main.querySelector("h1");if(top)top.parentElement.append(tools);
    const progress=make("div");progress.className="case-progress";progress.setAttribute("aria-hidden","true");document.body.append(progress);
    const update=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?Math.min(100,Math.max(0,window.scrollY/max*100)):100)+"%";};
    window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);update();
    headings.forEach((heading,index)=>{
      if(!heading.id)heading.id="reading-section-"+index;
      const copy=make("button","Copy section link");copy.type="button";
      copy.addEventListener("click",async()=>{const url=new URL(location.href);url.hash=heading.id;try{await navigator.clipboard.writeText(url.href);copy.textContent="Link copied";}catch{copy.textContent="Copy from address bar";location.hash=heading.id;}});heading.after(copy);
      const nav=make("div");nav.className="case-section-nav";
      const link=(h,label)=>{const a=make("a",label);if(!h.id)h.id="reading-section-"+headings.indexOf(h);a.href="#"+h.id;return a;};
      if(index)nav.append(link(headings[index-1],"Previous section"));
      if(index<headings.length-1)nav.append(link(headings[index+1],"Next section"));
      heading.parentElement.append(nav);
    });
    if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){write("portfolio-reading-section",entry.target.id);resume.hidden=false;}}},{rootMargin:"-15% 0px -65% 0px"});headings.forEach(h=>observer.observe(h));}
  });
})();
