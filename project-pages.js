(() => {
  "use strict";
  window.renderProjectPages=(nav,page,pageCount,total,pageSize,onChange)=>{
    nav.replaceChildren();if(pageCount<=1)return;
    const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
    const previous=make("button","Previous");previous.type="button";previous.disabled=page===0;previous.addEventListener("click",()=>onChange(page-1));
    const next=make("button","Next");next.type="button";next.disabled=page===pageCount-1;next.addEventListener("click",()=>onChange(page+1));
    const label=make("label","Page ");const select=make("select");
    for(let i=0;i<pageCount;i++){const option=make("option",(i+1)+" of "+pageCount);option.value=String(i);select.append(option);}
    select.value=String(page);select.addEventListener("change",()=>onChange(Number(select.value),"select"));label.append(select);
    const range=make("span",`Showing ${page*pageSize+1}–${Math.min(total,(page+1)*pageSize)} of ${total}`);range.setAttribute("aria-live","polite");
    nav.append(previous,label,next,range);
  };
})();