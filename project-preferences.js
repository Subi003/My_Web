(() => {
  "use strict";
  const key="portfolio-catalog-display";
  const defaults={sort:"featured",size:6,format:"txt"};
  const normalize=value=>({sort:["featured","name","name-desc","updated","oldest","language","status"].includes(value?.sort)?value.sort:defaults.sort,size:[6,12,24].includes(Number(value?.size))?Number(value.size):defaults.size,format:["txt","json","md","csv"].includes(value?.format)?value.format:defaults.format});
  window.catalogDisplayPreferences={
    load(){try{return normalize(JSON.parse(localStorage.getItem(key)||"{}"));}catch{return {...defaults};}},
    save(value){try{localStorage.setItem(key,JSON.stringify(normalize(value)));}catch{}},
    reset(){try{localStorage.removeItem(key);}catch{}return {...defaults};}
  };
})();