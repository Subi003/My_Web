(() => {
  "use strict";
  const cards=[...document.querySelectorAll(".grid .card")].filter(card=>card.querySelector("h3"));
  if(!cards.length)return;
  const start=document.createElement("button");start.type="button";start.textContent="Present case study";
  document.querySelector(".hero")?.append(start);
  const dialog=document.createElement("dialog");dialog.className="presentation";
  dialog.setAttribute("aria-label","Case study presentation");
  const heading=document.createElement("h2"),content=document.createElement("div"),position=document.createElement("p");
  position.setAttribute("role","status");
  const controls=document.createElement("div");controls.className="presentation-controls";
  const button=(label,action)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",action);return b;};
  let index=0;
  const previous=button("Previous",()=>show(index-1)),next=button("Next",()=>show(index+1)),close=button("Close",()=>dialog.close());
  function show(i){index=Math.max(0,Math.min(cards.length-1,i));heading.textContent=cards[index].querySelector("h3").textContent;content.replaceChildren(...[...cards[index].children].filter(el=>el.tagName!=="H3").map(el=>el.cloneNode(true)));position.textContent="Slide "+(index+1)+" of "+cards.length;previous.disabled=index===0;next.disabled=index===cards.length-1;}
  controls.append(previous,next,close);dialog.append(position,heading,content,controls);document.body.append(dialog);
  start.addEventListener("click",()=>{show(0);dialog.showModal();});
  dialog.addEventListener("keydown",event=>{if(event.key==="ArrowRight"){event.preventDefault();show(index+1);}if(event.key==="ArrowLeft"){event.preventDefault();show(index-1);}});
  dialog.addEventListener("close",()=>start.focus());
})();
