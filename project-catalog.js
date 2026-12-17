(() => {
  "use strict";
  const apiBase = (window.PORTFOLIO_API_BASE || "").replace(/\/$/, "");
  const grid = document.querySelector(".projects-grid");
  if (!grid) return;
  const section = grid.closest("section") || grid.parentElement;
  window.PORTFOLIO_CATALOG_PENDING = true;
  const skeletonStyle=document.createElement("style"); skeletonStyle.textContent=".project-skeleton{min-height:240px;border-radius:18px;background:linear-gradient(100deg,var(--panel-soft) 20%,rgba(255,255,255,.12) 40%,var(--panel-soft) 60%);background-size:200% 100%;animation:catalog-shimmer 1.2s infinite}@keyframes catalog-shimmer{to{background-position:-200% 0}}@media(prefers-reduced-motion:reduce){.project-skeleton{animation:none}}";document.head.append(skeletonStyle);
  const skeletons=Array.from({length:3},()=>{const item=element("div","project-skeleton");item.setAttribute("aria-hidden","true");return item;});
  grid.replaceChildren(...skeletons);
  let projects = [];
  const status = element("p", "catalog-status", "Loading projects…");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  grid.before(status);
  if (!apiBase) {
    status.textContent = "Project catalog is temporarily unavailable.";
    window.PORTFOLIO_CATALOG_PENDING = false;
    return;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function card(project) {
    const article = element("article", "project-card");
    const top = element("div", "project-top");
    top.append(element("div", "project-icon", project.language ? project.language.slice(0, 2).toUpperCase() : "✦"));
    top.append(element("span", "project-badge", project.featured ? "Featured" : ((project.topics || [])[0] || "Project")));
    if(project.image){const image=element("img","project-thumbnail");image.src=project.image;image.alt=project.imageAlt||`Preview of ${project.name}`;image.loading="lazy";image.decoding="async";if(project.imageSrcset)image.srcset=project.imageSrcset;article.append(image);}
    const title = element("h3", "", project.name);
    const summary = element("p", "", project.description || "Project details coming soon.");
    if(project.role||project.difficulty){const meta=element("p","project-meta-labels",[project.role&&`Role: ${project.role}`,project.difficulty&&`Difficulty: ${project.difficulty}`].filter(Boolean).join(" · "));article.append(meta);}
    if(project.archived||project.status){top.append(element("span","project-status",project.status||"Archived"));}
    const tags = element("div", "project-tags");
    [project.language, ...(project.topics || []).slice(0, 3)].filter(Boolean).forEach((tag) => tags.append(element("span", "", tag)));
    const meta = element("div", "project-meta");
    if (project.link) {
      const link = element("a", "", "Explore project →");
      link.href = project.link;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      meta.append(link);
    }
    article.append(top, title, summary, tags, meta);
    article.addEventListener("click",event=>{if(!event.target.closest("a"))return;try{const history=JSON.parse(sessionStorage.getItem("portfolio-recent-projects")||"[]").filter(item=>item.name!==project.name);history.unshift({name:project.name,description:project.description||"",link:project.link||""});sessionStorage.setItem("portfolio-recent-projects",JSON.stringify(history.slice(0,5)));}catch{}});
    const compare=element("label","project-compare");const check=element("input");check.type="checkbox";check.dataset.compareProject="true";check.value=project.name;compare.append(check,document.createTextNode(" Compare"));article.append(compare);
    return article;
  }

  const controls = element("div", "catalog-tools");
  const search = element("input", "catalog-search");
  search.type = "search"; search.placeholder = "Search projects"; search.setAttribute("aria-label", "Search projects");
  const sort = element("select", "catalog-sort"); sort.setAttribute("aria-label", "Sort projects");
  [["featured","Featured first"],["name","Name A to Z"],["updated","Recently updated"]].forEach(([value,label]) => { const option=element("option","",label); option.value=value; sort.append(option); });
  controls.append(search,sort); grid.before(controls);
  function render() {
    const query=search.value.trim().toLowerCase();
    const visible=projects.filter(p=>`${p.name} ${p.description||""} ${p.language||""} ${(p.topics||[]).join(" ")}`.toLowerCase().includes(query));
    visible.sort((a,b)=>sort.value==="name" ? a.name.localeCompare(b.name) : sort.value==="updated" ? String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")) : Number(b.featured)-Number(a.featured));
    grid.replaceChildren(...visible.map(card));
    status.textContent=`${visible.length} of ${projects.length} projects`;
    if(!visible.length) grid.append(element("p","project-filter-empty",query?"No projects match your search.":"No visible projects yet."));
    window.dispatchEvent(new Event("portfolio:projects-ready"));
  }
  search.addEventListener("input",render); sort.addEventListener("change",render);
  const cached=(()=>{try{return JSON.parse(sessionStorage.getItem("portfolio-projects")||"null")}catch{return null}})();
  if(Array.isArray(cached)) { projects=cached; render(); }
  fetch(`${apiBase}/api/public/projects`, { headers: { Accept: "application/json" }, cache: "no-store" })
    .then((response) => { if (!response.ok) throw new Error("Project catalog is unavailable."); return response.json(); })
    .then((result) => {
      if (!Array.isArray(result.projects)) throw new Error("Project catalog has an invalid format.");
      projects = result.projects;
      try { sessionStorage.setItem("portfolio-projects", JSON.stringify(projects)); } catch { /* Storage is optional. */ }
      render();
    })
    .catch(() => {
      if (!projects.length) {
        status.textContent = "Could not load projects.";
        const retry=element("button","catalog-retry","Retry");
        retry.type="button"; retry.addEventListener("click",()=>window.location.reload());
        status.append(" ",retry);
      }
    })
    .finally(() => {
      window.PORTFOLIO_CATALOG_PENDING = false;
      window.dispatchEvent(new Event("portfolio:projects-ready"));
    });
})();
