(() => {
  "use strict";
  const form=document.getElementById("planner");
  if(!form)return;
  const result=document.getElementById("result");
  const output=document.getElementById("brief");
  const status=document.getElementById("plannerStatus");
  const build=()=>{
    const data=new FormData(form);
    return [
      "Project: "+String(data.get("name")||"").trim(),
      "Type: "+data.get("type"),
      "Outcome: "+String(data.get("outcome")||"").trim(),
      "Deliverables: "+(data.getAll("deliverable").join(", ")||"To be discussed"),
      "Timeline: "+data.get("timeline"),
      "Constraints: "+(String(data.get("constraints")||"").trim()||"None listed")
    ].join("\n\n");
  };
  form.addEventListener("submit",event=>{
    event.preventDefault();output.textContent=build();result.hidden=false;
    status.textContent="Project brief created.";document.getElementById("resultTitle").scrollIntoView({block:"nearest"});
  });
  const invalidate=()=>{if(!result.hidden){result.hidden=true;status.textContent="Create the brief again to include your changes."; }};
  form.addEventListener("input",invalidate);
  form.addEventListener("change",invalidate);
  form.addEventListener("reset",()=>{result.hidden=true;status.textContent="Worksheet cleared.";});
  document.getElementById("copyBrief").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(output.textContent);status.textContent="Brief copied.";}
    catch{status.textContent="Copy unavailable. Select the brief text to copy it.";}
  });
  document.getElementById("saveBrief").addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([output.textContent],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="project-brief.txt";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Download prepared.";
  });
})();
