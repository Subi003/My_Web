(() => {
  "use strict";
  window.downloadProjectCatalog=projects=>{
    if(!projects.length)return;
    const text=projects.map(p=>[
      p.name,
      p.description||"No description listed",
      "Language: "+(p.language||"Not listed"),
      "Topics: "+((p.topics||[]).join(", ")||"Not listed"),
      "Status: "+(p.status||"Not listed"),
      ...(p.link?["Link: "+p.link]:[])
    ].join("\n")).join("\n\n");
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="project-catalog.txt";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
})();