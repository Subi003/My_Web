(() => {
  "use strict";
  const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
  window.showProjectComparison=projects=>{
    const dialog=make("dialog");dialog.className="comparison-dialog";dialog.setAttribute("aria-label","Compare projects");
    const close=make("button","Close");close.type="button";close.addEventListener("click",()=>dialog.close());
    const table=make("table"),head=make("thead"),row=make("tr");row.append(make("th","Project"));
    const fields=[["Description",p=>p.description],["Language",p=>p.language],["Topics",p=>(p.topics||[]).join(", ")],["Status",p=>p.status]];
    fields.forEach(([label])=>{const th=make("th",label);th.scope="col";row.append(th);});head.append(row);table.append(head);
    const columns=[...row.children];
    const body=make("tbody");projects.forEach(p=>{const tr=make("tr"),name=make("th",p.name);name.scope="row";tr.append(name);fields.forEach(([,value])=>tr.append(make("td",value(p)||"Not listed")));body.append(tr);});table.append(body);
    const scroll=make("div");scroll.className="comparison-scroll";scroll.append(table);
    const download=make("button","Download comparison");download.type="button";
    download.addEventListener("click",()=>{const text=projects.map(p=>[p.name,...fields.map(([label,value])=>label+": "+(value(p)||"Not listed"))].join("\n")).join("\n\n");const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const link=make("a");link.href=url;link.download="project-comparison.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
    const markdown=make("button","Download Markdown");markdown.type="button";
    markdown.addEventListener("click",()=>{const text=window.projectComparisonFormat.markdown(projects);const url=URL.createObjectURL(new Blob([text],{type:"text/markdown;charset=utf-8"}));const link=make("a");link.href=url;link.download="project-comparison.md";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
    const csv=make("button","Download CSV");csv.type="button";
    csv.addEventListener("click",()=>{const text=window.projectCatalogCsv(projects);const url=URL.createObjectURL(new Blob([text],{type:"text/csv;charset=utf-8"}));const link=make("a");link.href=url;link.download="project-comparison.csv";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
    const share=make("button","Share comparison");share.type="button";
    const fallback=make("input");fallback.hidden=true;fallback.readOnly=true;fallback.setAttribute("aria-label","Comparison link");
    share.addEventListener("click",async()=>{const url=new URL(location.href);url.searchParams.delete("project");url.searchParams.delete("compare");projects.forEach(p=>url.searchParams.append("compare",p.name));url.hash="projects";try{await navigator.clipboard.writeText(url.href);share.textContent="Link copied";}catch{fallback.value=url.href;fallback.hidden=false;fallback.focus();fallback.select();}});
    const differences=make("input");differences.type="checkbox";
    const differenceLabel=make("label");differenceLabel.append(differences," Show differences only");
    differences.addEventListener("change",()=>{
      fields.forEach(([,value],i)=>{const values=projects.map(p=>value(p)||"Not listed");const hide=differences.checked&&new Set(values).size===1;columns[i+1].hidden=hide;[...body.rows].forEach(tr=>tr.cells[i+1].hidden=hide);});
    });
    const print=make("button","Print comparison");print.type="button";print.addEventListener("click",()=>window.print());
    const actions=make("div");actions.className="comparison-actions";actions.append(download,markdown,csv,share,print,close,fallback);
    dialog.append(make("h2","Project comparison"),differenceLabel,scroll,actions);document.body.append(dialog);
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});dialog.showModal();
  };
})();