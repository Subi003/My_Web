(() => {
  "use strict";
  const tools=document.querySelector(".guide-tools");
  if(!tools)return;
  const cards=[...document.querySelectorAll(".guide-grid article")];
  const search=document.getElementById("guideSearch"),category=document.getElementById("guideCategory"),count=document.getElementById("guideCount");
  [...new Set(cards.map(c=>c.dataset.category))].sort().forEach(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;category.append(option);});
  const update=()=>{const q=search.value.trim().toLowerCase();let total=0;cards.forEach(card=>{const visible=card.textContent.toLowerCase().includes(q)&&(!category.value||card.dataset.category===category.value);card.hidden=!visible;if(visible)total++;});count.textContent=total+" of "+cards.length+" pages";};
  search.addEventListener("input",update);category.addEventListener("change",update);
  document.getElementById("guideReset").addEventListener("click",()=>{search.value="";category.value="";update();});
  tools.hidden=false;update();
})();