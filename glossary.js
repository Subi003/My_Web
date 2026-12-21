(() => {
  "use strict";
  const tools=document.querySelector(".glossary-tools"),search=document.getElementById("termSearch"),count=document.getElementById("termCount");
  if(!tools)return;
  const terms=[...document.querySelectorAll("#terms > div")];
  const update=()=>{const query=search.value.trim().toLowerCase();let shown=0;terms.forEach(term=>{const visible=term.textContent.toLowerCase().includes(query);term.hidden=!visible;if(visible)shown++;});count.textContent=shown+" of "+terms.length+" terms";document.getElementById("noTerms").hidden=shown!==0;document.getElementById("exportTerms").disabled=shown===0;};
  terms.forEach(term=>{
    const button=document.createElement("button");button.type="button";button.className="term-copy";button.textContent="Copy term link";
    button.addEventListener("click",async()=>{const url=new URL(location.href);url.hash=term.id;try{await navigator.clipboard.writeText(url.href);button.textContent="Link copied";setTimeout(()=>button.textContent="Copy term link",1800);}catch{location.hash=term.id;button.textContent="Link in address bar";}});
    term.querySelector("dd").append(button);
  });
  search.addEventListener("input",update);
  document.getElementById("clearTerms").addEventListener("click",()=>{search.value="";update();search.focus();});
  document.getElementById("termIndex").addEventListener("click",()=>{search.value="";update();});
  document.getElementById("exportTerms").addEventListener("click",()=>{const text=terms.filter(term=>!term.hidden).map(term=>term.querySelector("dt").textContent+"\n"+term.querySelector("dd").firstChild.textContent.trim()).join("\n\n");const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="portfolio-glossary.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  tools.hidden=false;update();
  window.addEventListener("hashchange",()=>{if(terms.some(t=>"#"+t.id===location.hash)){search.value="";update();}});
})();
