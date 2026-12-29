(() => {
  "use strict";
  const escapeCell=value=>String(value||"Not listed").replaceAll("\\","\\\\").replaceAll("|","\\|").replace(/[\r\n]+/g," ");
  const fields=[["Description",p=>p.description],["Language",p=>p.language],["Topics",p=>(p.topics||[]).join(", ")],["Status",p=>p.status]];
  function markdown(projects){
    const rows=[["Project",...fields.map(([label])=>label)],["---",...fields.map(()=>"---")],
      ...projects.map(p=>[p.name,...fields.map(([,value])=>value(p))])];
    return rows.map(row=>"| "+row.map(escapeCell).join(" | ")+" |").join("\n");
  }
  window.projectComparisonFormat={markdown};
})();