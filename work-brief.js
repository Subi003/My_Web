(() => {
  "use strict";
  const tools=document.querySelector(".brief-tools");
  if(!tools)return;
  const checks=[...document.querySelectorAll("#briefSections input")];
  const sections=[...document.querySelectorAll("[data-brief-section]")];
  const status=document.getElementById("briefStatus");
  const update=()=>{sections.forEach(section=>{const check=checks.find(c=>c.value===section.dataset.briefSection);section.hidden=!check?.checked;});};
  checks.forEach(check=>check.addEventListener("change",update));
  tools.hidden=false;update();
  document.getElementById("printBrief").addEventListener("click",()=>window.print());
  document.getElementById("downloadBrief").addEventListener("click",()=>{
    const header=document.querySelector("main header").innerText;
    const body=sections.filter(section=>!section.hidden).map(section=>section.innerText).join("\n\n");
    const url=URL.createObjectURL(new Blob([header+"\n\n"+body+"\n"],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="sudhanshu-work-brief.txt";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Text download prepared.";
  });
})();
