(() => {
  "use strict";
  window.catalogFilterLinks={
    read(){try{const value=JSON.parse(new URL(location.href).searchParams.get("filters")||"{}");return value&&typeof value==="object"?value:{};}catch{return {};}},
    async share(state){
      const url=new URL(location.href);url.searchParams.delete("project");url.searchParams.delete("compare");
      url.searchParams.set("filters",JSON.stringify(state));url.hash="projects";
      try{await navigator.clipboard.writeText(url.href);return {copied:true,url:url.href};}
      catch{return {copied:false,url:url.href};}
    }
  };
})();