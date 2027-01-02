(() => {
  "use strict";
  const csvCell=value=>'"'+String(value??"").replaceAll('"','""')+'"';
  const csv=projects=>[
    ["Name","Description","Language","Topics","Status","Link"],
    ...projects.map(p=>[p.name,p.description,p.language,(p.topics||[]).join(", "),p.status,p.link])
  ].map(row=>row.map(csvCell).join(",")).join("\r\n");
  window.projectCatalogCsv=csv;
  window.downloadProjectCatalog=(projects,format="txt")=>{
    if(!projects.length)return;
    const text=format==="csv"?csv(projects):format==="md"?window.projectComparisonFormat.markdown(projects):format==="json"?JSON.stringify(projects.map(p=>({name:p.name,description:p.description||"",language:p.language||"",topics:p.topics||[],status:p.status||"",link:p.link||""})),null,2):projects.map(p=>[
      p.name,
      p.description||"No description listed",
      "Language: "+(p.language||"Not listed"),
      "Topics: "+((p.topics||[]).join(", ")||"Not listed"),
      "Status: "+(p.status||"Not listed"),
      ...(p.link?["Link: "+p.link]:[])
    ].join("\n")).join("\n\n");
    const url=URL.createObjectURL(new Blob([text],{type:format==="csv"?"text/csv;charset=utf-8":format==="md"?"text/markdown;charset=utf-8":format==="json"?"application/json;charset=utf-8":"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="project-catalog."+(format==="csv"?"csv":format==="md"?"md":format==="json"?"json":"txt");link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
})();