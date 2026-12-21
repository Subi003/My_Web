(() => {
  "use strict";
  const form=document.getElementById("reviewForm");
  if(!form)return;
  const checks=[...form.querySelectorAll('input[type="checkbox"]')];
  const name=document.getElementById("reviewName"),notes=document.getElementById("reviewNotes");
  const progress=document.getElementById("reviewProgress"),label=document.getElementById("progressText");
  const status=document.getElementById("reviewStatus"),key="portfolio-interface-review";
  const update=()=>{const count=checks.filter(c=>c.checked).length;progress.max=checks.length;progress.value=count;label.textContent=count+" of "+checks.length+" reviewed";};
  const snapshot=()=>({name:name.value,notes:notes.value,checked:checks.filter(c=>c.checked).map(c=>c.value)});
  form.addEventListener("change",update);
  form.addEventListener("reset",()=>{name.value="";setTimeout(update,0);status.textContent="Current review cleared.";});
  document.getElementById("saveReview").addEventListener("click",()=>{try{localStorage.setItem(key,JSON.stringify(snapshot()));status.textContent="Progress saved on this device.";}catch{status.textContent="Storage unavailable.";}});
  document.getElementById("loadReview").addEventListener("click",()=>{try{
    const saved=JSON.parse(localStorage.getItem(key)||"null");
    if(!saved){status.textContent="No saved review found.";return;}
    name.value=typeof saved.name==="string"?saved.name:"";notes.value=typeof saved.notes==="string"?saved.notes:"";
    const selected=new Set(Array.isArray(saved.checked)?saved.checked:[]);checks.forEach(c=>c.checked=selected.has(c.value));update();status.textContent="Saved review restored.";
  }catch{status.textContent="Could not restore progress.";}});
  document.getElementById("deleteReview").addEventListener("click",()=>{try{localStorage.removeItem(key);status.textContent="Saved progress deleted.";}catch{status.textContent="Could not delete saved progress.";}});
  document.getElementById("exportReview").addEventListener("click",()=>{
    const entries=checks.map(c=>(c.checked?"[Reviewed] ":"[Pending] ")+c.parentElement.textContent.trim());
    const text=["Interface review: "+(name.value.trim()||"Untitled"),label.textContent,"",...entries,"","Observations:",notes.value.trim()||"None recorded"].join("\n");
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="interface-review.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Review export prepared.";
  });
  update();
})();
