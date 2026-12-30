(() => {
  "use strict";
  const key="portfolio-projects",timeKey="portfolio-projects-updated";
  window.projectCatalogCache={
    read(storage){try{const projects=JSON.parse(storage.getItem(key)||"null");const updatedAt=Number(storage.getItem(timeKey))||0;return {projects:Array.isArray(projects)?projects:null,updatedAt};}catch{return {projects:null,updatedAt:0};}},
    write(storage,projects,now=Date.now()){try{storage.setItem(key,JSON.stringify(projects));storage.setItem(timeKey,String(now));}catch{}return now;},
    label(updatedAt){return Number.isFinite(updatedAt)&&updatedAt>0?"Updated "+new Date(updatedAt).toLocaleString():"";}
  };
})();