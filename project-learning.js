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
    const diagram=make("div");diagram.setAttribute("aria-label","Project and associated technologies");
    diagram.style.cssText="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0";
    const root=make("strong",project.name);root.style.cssText="border:1px solid currentColor;border-radius:8px;padding:8px";
    const branches=make("ul");branches.style.cssText="list-style:none;border-left:2px solid currentColor;margin:0;padding:0 0 0 14px";
    topics.forEach(topic=>{const node=make("li",topic);node.style.cssText="border-left:12px solid currentColor;padding:4px 8px;margin:4px 0";branches.append(node);});
    diagram.append(root,branches);
    details.append(topics.length?diagram:make("p","Technology details are not listed."));
    details.append(make("h4","Project milestones"));
    const list=make("ol");
    const milestones=Array.isArray(project.milestones)?project.milestones:[];
    if(milestones.length) milestones.forEach(item=>list.append(make("li",item.label+(item.completed?" · Complete":" · Planned"))));
    else list.append(make("li",project.status?"Current status: "+project.status:"Current status not listed"));
    if(project.updatedAt)list.append(make("li","Last updated: "+project.updatedAt));
    details.append(list);card.append(details);
  };
  document.addEventListener("DOMContentLoaded",()=>{
    const main=document.querySelector(".case-study")||document.querySelector(".container")||document.body;
    if(!document.querySelector(".stat-strip"))return;
    const panel=make("section");panel.append(make("h2","Example architecture"));
    const flow=make("ol");flow.setAttribute("aria-label","Architecture steps");
    const explanation=make("p");explanation.setAttribute("role","status");
    const stages=[["Spreadsheet","The user selects a local spreadsheet."],["Browser parsing","The browser reads worksheet rows."],["Column mapping","The user chooses location, revenue and expense columns."],["Report","The dashboard aggregates rows by location."],["CSV export","The report is downloaded as a CSV file."]];
    stages.forEach(([name,description])=>{const item=make("li"),button=make("button",name);button.type="button";button.addEventListener("click",()=>{explanation.textContent=description;});item.append(button);flow.append(item);});
    panel.append(flow,explanation);
    const processHeading=Array.from(document.querySelectorAll("h3")).find(h=>h.textContent.trim()==="Process");
    const processList=processHeading?.parentElement?.querySelector("ol,ul");
    if(processList){const tracker=make("section");tracker.append(make("h2","Documented milestones"));const list=make("ol");Array.from(processList.children).forEach(item=>list.append(make("li",item.textContent.trim())));tracker.append(list);main.append(tracker);}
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
