(() => {
  "use strict";
  window.highlightProjectText=(element,query)=>{
    const text=element.textContent;
    const needle=String(query||"").trim();
    if(!needle)return;
    const escaped=Array.from(needle,char=>"\\^$.*+?()[]{}|".includes(char)?"\\"+char:char).join("");
    const matches=[...text.matchAll(new RegExp(escaped,"giu"))];
    if(!matches.length)return;
    const fragment=document.createDocumentFragment();
    let start=0;
    for(const match of matches){
      fragment.append(document.createTextNode(text.slice(start,match.index)));
      const mark=document.createElement("mark");mark.textContent=match[0];fragment.append(mark);
      start=match.index+match[0].length;
    }
    fragment.append(document.createTextNode(text.slice(start)));element.replaceChildren(fragment);
  };
})();