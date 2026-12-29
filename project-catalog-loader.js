(() => {
  "use strict";
  window.loadProjectCatalog=async (fetcher,endpoint)=>{
    const response=await fetcher(endpoint,{headers:{Accept:"application/json"},cache:"no-store"});
    if(!response.ok)throw new Error("Project catalog is unavailable.");
    const result=await response.json();
    if(!result||!Array.isArray(result.projects))throw new Error("Project catalog has an invalid format.");
    return result.projects;
  };
})();