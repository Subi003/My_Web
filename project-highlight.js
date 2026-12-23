(() => {
  "use strict";
  window.highlightProjectText=(element,query)=>{
    const text=element.textContent;
    const needle=String(query||"").trim();
    if(!needle)return;
    const lower=text.toLowerCase(),term=needle.toLowerCase();
    let start=0,index=lower.indexOf(term);
    if(index<0)return;
    const fragment=document.createDocumentFragment();
    while(index>=0){
      fragment.append(document.createTextNode(text.slice(start,index)));
      const mark=document.createElement("mark");mark.textContent=text.slice(index,index+needle.length);fragment.append(mark);
      start=index+needle.length;index=lower.indexOf(term,start);
    }
    fragment.append(document.createTextNode(text.slice(start)));element.replaceChildren(fragment);
  };
})();