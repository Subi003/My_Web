(() => {
  "use strict";
  const tools=document.querySelector(".glossary-tools"),search=document.getElementById("termSearch"),count=document.getElementById("termCount");
  if(!tools)return;
  const terms=[...document.querySelectorAll("#terms > div")];
  const update=()=>{const query=search.value.trim().toLowerCase();let shown=0;terms.forEach(term=>{const visible=term.textContent.toLowerCase().includes(query);term.hidden=!visible;if(visible)shown++;});count.textContent=shown+" of "+terms.length+" terms";};
  search.addEventListener("input",update);
  document.getElementById("clearTerms").addEventListener("click",()=>{search.value="";update();search.focus();});
  tools.hidden=false;update();
})();