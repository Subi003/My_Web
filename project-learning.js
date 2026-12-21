(() => {
  "use strict";
  const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
  const download=(name,text)=>{const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const a=make("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  window.addProjectLearning = (card,project) => {
    const topics=[project.language,...(project.topics||[])].filter(Boolean);
    const details=make("details");details.append(make("summary","Project learning details"));
    const save=make("button","Download skills summary");save.type="button";
    save.addEventListener("click",()=>download("project-skills.txt",project.name+"\nSkills: "+(topics.join(", ")||"Not listed")+"\n"+(project.description||"")));
    details.append(save);
    const heading=make("h4","Technology relationships");details.append(heading);
    const diagram=make("p",topics.length?topics.join(" ↔ "):"Technology details are not listed.");details.append(diagram);
    details.append(make("h4","Project milestones"));
    const list=make("ul");list.append(make("li",project.status?"Current status: "+project.status:"Current status not listed"));
    if(project.updatedAt)list.append(make("li","Last updated: "+project.updatedAt));
    details.append(list);card.append(details);
  };
  document.addEventListener("DOMContentLoaded",()=>{
    const main=document.querySelector(".case-study")||document.querySelector(".container")||document.body;
    if(!document.querySelector(".stat-strip"))return;
    const panel=make("section");panel.append(make("h2","Example architecture"));
    panel.append(make("p","Spreadsheet → Browser parsing → Column mapping → Report → CSV export"));
    panel.append(make("p","This describes the in-browser flow of the OpsPilot AI case study."));
    const examples=make("section");examples.append(make("h2","Code examples"));
    const tabs=make("div"),pre=make("pre"),code=make("code");pre.append(code);
    const samples={HTML:'<button type="button">Export report</button>',JavaScript:'const rows = [{ location: "Delhi", revenue: 1200 }];\nconst total = rows.reduce((sum, row) => sum + row.revenue, 0);'};
    let current="HTML";code.textContent=samples[current];
    Object.keys(samples).forEach(name=>{const button=make("button",name);button.type="button";button.addEventListener("click",()=>{current=name;code.textContent=samples[name];});tabs.append(button);});
    const copy=make("button","Copy code");copy.type="button";const notice=make("span");notice.setAttribute("role","status");
    copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(samples[current]);notice.textContent="Copied";}catch{notice.textContent="Select the code to copy it.";}});examples.append(tabs,pre,copy,notice);main.append(panel,examples);
  });
})();
