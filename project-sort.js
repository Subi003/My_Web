(() => {
  "use strict";
  const timestamp=value=>{const time=Date.parse(value||"");return Number.isFinite(time)?time:null;};
  window.sortCatalogProjects=(projects,order)=>{
    const result=[...projects];
    const name=(a,b)=>String(a.name||"").localeCompare(String(b.name||""));
    const dates=(a,b,direction)=>{const x=timestamp(a.updatedAt),y=timestamp(b.updatedAt);if(x===null&&y===null)return 0;if(x===null)return 1;if(y===null)return -1;return direction*(x-y);};
    if(order==="name")return result.sort(name);
    if(order==="name-desc")return result.sort((a,b)=>name(b,a));
    if(order==="updated")return result.sort((a,b)=>dates(a,b,-1));
    if(order==="oldest")return result.sort((a,b)=>dates(a,b,1));
    return result.sort((a,b)=>Number(Boolean(b.featured))-Number(Boolean(a.featured)));
  };
})();