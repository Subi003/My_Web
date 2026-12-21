(() => {
  "use strict";
  const tools=document.querySelector(".glossary-tools"),search=document.getElementById("termSearch"),count=document.getElementById("termCount");
  if(!tools)return;
  const terms=[...document.querySelectorAll("#terms > div")],index=document.getElementById("termIndex");
  const letters=new Map();
  terms.forEach(term=>{
    const title=term.querySelector("dt").textContent.trim();
    term.id="term-"+title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    const letter=title[0].toUpperCase();if(!letters.has(letter))letters.set(letter,term);
    const link=document.createElement("a");link.href="#"+term.id;link.textContent="Link to term";link.className="term-link";term.append(link);
  });
  [...letters].sort(([a],[b])=>a.localeCompare(b)).forEach(([letter,term])=>{const link=document.createElement("a");link.href="#"+term.id;link.textContent=letter;link.addEventListener("click",()=>{search.value="";update();});index.append(link);});
  const update=()=>{const query=search.value.trim().toLowerCase();let shown=0;terms.forEach(term=>{const visible=term.textContent.toLowerCase().includes(query);term.hidden=!visible;if(visible)shown++;});count.textContent=shown+" of "+terms.length+" terms";document.getElementById("noTerms").hidden=shown!==0;document.getElementById("exportTerms").disabled=shown===0;};
  search.addEventListener("input",update);
  document.getElementById("clearTerms").addEventListener("click",()=>{search.value="";update();search.focus();});
  document.getElementById("exportTerms").addEventListener("click",()=>{const text=terms.filter(term=>!term.hidden).map(term=>term.querySelector("dt").textContent+"\n"+term.querySelector("dd").textContent).join("\n\n");const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="portfolio-glossary.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  tools.hidden=false;index.hidden=false;update();
  if(location.hash){const target=terms.find(term=>"#"+term.id===location.hash);target?.scrollIntoView();}
})();