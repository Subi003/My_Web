(() => {
  "use strict";
  const main=document.querySelector("main")||document.querySelector(".case-study")||document.body;
  const headings=[...main.querySelectorAll("h2,h3")].filter(h=>h.textContent.trim());
  if(headings.length){
    const toc=document.createElement("nav");toc.className="case-study-toc";toc.setAttribute("aria-label","Case study contents");
    const title=document.createElement("strong");title.textContent="On this page";toc.append(title);
    const list=document.createElement("ol");
    headings.forEach((heading,index)=>{if(!heading.id)heading.id=`case-section-${index+1}`;const li=document.createElement("li"),a=document.createElement("a");a.href=`#${heading.id}`;a.textContent=heading.textContent.trim();li.append(a);list.append(li)});
    toc.append(list);headings[0].before(toc);
  }
  const words=(main.innerText||"").trim().split(/\s+/).filter(Boolean).length;
  const read=document.createElement("p");read.className="reading-time";read.textContent=`${Math.max(1,Math.ceil(words/200))} min read · ${words.toLocaleString()} words`;
  main.prepend(read);
  const related=document.createElement("section");related.className="related-projects";related.setAttribute("aria-labelledby","related-title");
  const h=document.createElement("h2");h.id="related-title";h.textContent="Explore related projects";
  const links=document.createElement("div");links.className="related-project-links";
  [["OpsPilot AI","index.html#projects"],["Portfolio","index.html#projects"],["Browse all projects","index.html#projects"]].forEach(([name,href])=>{const a=document.createElement("a");a.href=href;a.textContent=name;links.append(a)});
  related.append(h,links);main.append(related);
})();