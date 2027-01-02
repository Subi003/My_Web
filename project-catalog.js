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
    grid.replaceChildren();status.textContent = "Project catalog is temporarily unavailable.";
    window.PORTFOLIO_CATALOG_PENDING = false;
    return;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  let sharedProject=new URL(location.href).searchParams.get("project")||"";
  function clearShared(){sharedProject="";const url=new URL(location.href);if(!url.searchParams.has("project")&&!url.searchParams.has("filters"))return;url.searchParams.delete("project");url.searchParams.delete("filters");history.replaceState(history.state,"",url);}
  function projectUrl(name){const url=new URL(location.href);url.searchParams.set("project",name);url.hash="projects";return url.href;}
  function card(project) {
    const article = element("article", "project-card");
    const top = element("div", "project-top");
    top.append(element("div", "project-icon", project.language ? project.language.slice(0, 2).toUpperCase() : "✦"));
    top.append(element("span", "project-badge", project.featured ? "Featured" : ((project.topics || [])[0] || "Project")));
    if(project.image){const image=element("img","project-thumbnail");image.src=project.image;image.alt=project.imageAlt||`Preview of ${project.name}`;image.loading="lazy";image.decoding="async";if(project.imageSrcset)image.srcset=project.imageSrcset;article.append(image);}
    const title = element("h3", "", project.name);
    const summary = element("p", "", project.description || "Project details coming soon.");
    window.highlightProjectText?.(title,search.value);window.highlightProjectText?.(summary,search.value);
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
    const share=element("button","project-share","Share project");share.type="button";
    const shareField=element("input","project-share-url");shareField.readOnly=true;shareField.hidden=true;shareField.setAttribute("aria-label","Project link");
    share.addEventListener("click",async()=>{const url=projectUrl(project.name);try{await navigator.clipboard.writeText(url);share.textContent="Link copied";setTimeout(()=>share.textContent="Share project",1800);}catch{shareField.value=url;shareField.hidden=false;shareField.focus();shareField.select();}});
    meta.append(share,shareField);
    article.append(top, title, summary, tags, meta);
    window.addProjectLearning?.(article, project);
    window.portfolioTools?.addCard(article, project);
    article.addEventListener("click",event=>{if(!event.target.closest("a"))return;try{const history=JSON.parse(sessionStorage.getItem("portfolio-recent-projects")||"[]").filter(item=>item.name!==project.name);history.unshift({name:project.name,description:project.description||"",link:project.link||""});sessionStorage.setItem("portfolio-recent-projects",JSON.stringify(history.slice(0,5)));}catch{}});
    const compare=element("label","project-compare");const check=element("input");check.type="checkbox";check.dataset.compareProject="true";check.value=project.name;compare.append(check,document.createTextNode(" Compare"));article.append(compare);
    return article;
  }

  const controls = element("div", "catalog-tools");
  const search = element("input", "catalog-search");
  search.value=sharedProject;
  search.type = "search"; search.placeholder = "Search projects"; search.setAttribute("aria-label", "Search projects");
  const sort = element("select", "catalog-sort"); sort.setAttribute("aria-label", "Sort projects");
  [["featured","Featured first"],["name","Name A to Z"],["name-desc","Name Z to A"],["updated","Recently updated"],["oldest","Oldest updated"],["language","Language A to Z"],["status","Status A to Z"]].forEach(([value,label]) => { const option=element("option","",label); option.value=value; sort.append(option); });
  const favoritesOnly=element("button","catalog-favorites","Favorites only"); favoritesOnly.type="button";favoritesOnly.setAttribute("aria-pressed","false");
  let page=0;let pageSize=6;let onlyFavorites=false;
  const size=element("select","catalog-page-size");size.setAttribute("aria-label","Projects per page");
  [6,12,24].forEach(n=>{const option=element("option","",n+" per page");option.value=String(n);size.append(option);});
  const reset=element("button","","Reset filters");reset.type="button";
  const random=element("button","","Surprise me");random.type="button";
  const exportFavorites=element("button","","Export favorites");exportFavorites.type="button";
  const prefs=window.catalogDisplayPreferences?.load()||{sort:"featured",size:6,format:"txt"};sort.value=prefs.sort;size.value=String(prefs.size);pageSize=prefs.size;
  const resetDisplay=element("button","catalog-reset-display","Reset display");resetDisplay.type="button";
  const saveDisplay=()=>window.catalogDisplayPreferences?.save({sort:sort.value,size:pageSize,format:exportFormat.value});
  resetDisplay.addEventListener("click",()=>{const defaults=window.catalogDisplayPreferences?.reset()||{sort:"featured",size:6};sort.value=defaults.sort;size.value=String(defaults.size);pageSize=defaults.size;exportFormat.value=defaults.format||"txt";page=0;render();});
  const pages=element("nav","portfolio-pages");pages.setAttribute("aria-label","Project pages");grid.after(pages);
  const exportCatalog=element("button","","Export filtered projects");exportCatalog.type="button";exportCatalog.disabled=true;
  const exportFormat=element("select","catalog-export-format");exportFormat.setAttribute("aria-label","Catalog export format");
  [["txt","Text"],["json","JSON"],["md","Markdown"],["csv","CSV"]].forEach(([value,label])=>{const option=element("option","",label);option.value=value;exportFormat.append(option);});
  exportFormat.value=prefs.format||"txt";exportFormat.addEventListener("change",saveDisplay);
  let filteredProjects=[];exportCatalog.addEventListener("click",()=>window.downloadProjectCatalog?.(filteredProjects,exportFormat.value));
  const statusFilter=window.createStatusFilter?.(()=>{clearShared();page=0;render();});
  const topicFilter=window.createTopicFilter?.(()=>{clearShared();page=0;render();});
  const languageFilter=window.createLanguageFilter?.(()=>{clearShared();page=0;render();});
  function restoreFilters(){
    const state=window.catalogFilterLinks?.read()||{};
    search.value=sharedProject||(typeof state.search==="string"?state.search:"");
    languageFilter?.set(state.language);topicFilter?.set(state.topic);statusFilter?.set(state.status);
  }
  restoreFilters();
  const shareFilters=element("button","","Share filters");shareFilters.type="button";
  const filterLink=element("input","catalog-filter-link");filterLink.hidden=true;filterLink.readOnly=true;filterLink.setAttribute("aria-label","Filtered catalog link");
  shareFilters.addEventListener("click",async()=>{
    const result=await window.catalogFilterLinks?.share({search:search.value,language:languageFilter?.element.value||"",topic:topicFilter?.element.value||"",status:statusFilter?.element.value||""});
    if(!result)return;
    if(result.copied){shareFilters.textContent="Link copied";setTimeout(()=>shareFilters.textContent="Share filters",1800);}
    else{filterLink.value=result.url;filterLink.hidden=false;filterLink.focus();filterLink.select();}
  });
  if(languageFilter)controls.append(languageFilter.element);
  if(topicFilter)controls.append(topicFilter.element);
  if(statusFilter)controls.append(statusFilter.element);
  const selectPage=element("button","select-comparison-page","Select page for comparison");selectPage.type="button";selectPage.disabled=true;
  let currentPageProjects=[];
  selectPage.addEventListener("click",()=>{window.togglePageSelection?.(selectedNames,currentPageProjects);clearComparisonUrl();render();});
  const refreshButton=element("button","","Refresh catalog");refreshButton.type="button";refreshButton.addEventListener("click",refreshCatalog);
  controls.append(search,sort,favoritesOnly,size,resetDisplay,reset,random,exportFavorites,exportFormat,exportCatalog,shareFilters,filterLink,selectPage,refreshButton); grid.before(controls);
  window.attachCatalogSearchHistory?.(search,controls);
  const renderActiveFilters=window.createActiveFilters?.(controls);
  let lastUpdated=0;
  function readComparison(){
    const url=new URL(location.href);
    if(url.searchParams.has("compare"))return url.searchParams.getAll("compare");
    try{return window.comparisonSession?.read(sessionStorage)||[];}catch{return [];}
  }
  const selectedNames=new Set(readComparison());
  function clearComparisonUrl(){try{window.comparisonSession?.write(sessionStorage,selectedNames);}catch{}const url=new URL(location.href);if(!url.searchParams.has("compare"))return;url.searchParams.delete("compare");history.replaceState(history.state,"",url);}
  function render() {
    languageFilter?.update(projects);topicFilter?.update(projects);statusFilter?.update(projects);
    const query=search.value.trim().toLowerCase();
    const chips=[];
    const refresh=()=>{page=0;render();};
    if(query)chips.push({label:"Search: "+search.value.trim(),remove:()=>{clearShared();search.value="";refresh();}});
    if(languageFilter?.element.value)chips.push({label:"Language: "+languageFilter.element.value,remove:()=>{languageFilter.reset();refresh();}});
    if(topicFilter?.element.value)chips.push({label:"Topic: "+topicFilter.element.value,remove:()=>{topicFilter.reset();refresh();}});
    if(statusFilter?.element.value)chips.push({label:"Status: "+statusFilter.element.value,remove:()=>{statusFilter.reset();refresh();}});
    if(onlyFavorites)chips.push({label:"Favorites",remove:()=>{onlyFavorites=false;favoritesOnly.setAttribute("aria-pressed","false");refresh();}});
    renderActiveFilters?.(chips);
    let visible=projects.filter(p=>`${p.name} ${p.description||""} ${p.language||""} ${(p.topics||[]).join(" ")}`.toLowerCase().includes(query) && (!sharedProject || p.name===sharedProject) && (!statusFilter || statusFilter.matches(p)) && (!topicFilter || topicFilter.matches(p)) && (!languageFilter || languageFilter.matches(p)) && (!onlyFavorites || window.portfolioTools?.isFavorite(p.name)));
    visible=window.sortCatalogProjects?window.sortCatalogProjects(visible,sort.value):visible;
    filteredProjects=visible;exportCatalog.disabled=!visible.length;
    const pageCount=Math.max(1,Math.ceil(visible.length/pageSize));page=Math.min(page,pageCount-1);
    currentPageProjects=visible.slice(page*pageSize,(page+1)*pageSize);
    selectPage.disabled=!currentPageProjects.length;selectPage.textContent=currentPageProjects.length&&currentPageProjects.every(p=>selectedNames.has(p.name))?"Deselect page":"Select page for comparison";
    grid.replaceChildren(...currentPageProjects.map(card));
    pages.replaceChildren();
    window.renderProjectPages?.(pages,page,pageCount,visible.length,pageSize,nextPage=>{
      page=Math.max(0,Math.min(pageCount-1,nextPage));render();
      (pages.querySelector("select")||search).focus();
    });
    status.textContent=`${visible.length} of ${projects.length} projects`;
    const updatedLabel=window.projectCatalogCache?.label(lastUpdated);if(updatedLabel)status.append(" · "+updatedLabel);
    const recent=(()=>{try{return JSON.parse(sessionStorage.getItem("portfolio-recent-projects")||"[]")}catch{return[]}})();
    let recentBox=document.getElementById("recentProjects");if(!recentBox){recentBox=element("section","recent-projects");recentBox.id="recentProjects";grid.after(recentBox);}
    recentBox.replaceChildren();if(recent.length){recentBox.append(element("h2","","Recently viewed"),...recent.map(item=>{const a=element("a","",item.name);a.href=item.link||"#projects";recentBox.append;return a;}));}
    let recommendationBox=document.getElementById("recommendedProjects");if(!recommendationBox){recommendationBox=element("section","recommended-projects");recommendationBox.id="recommendedProjects";recentBox.after(recommendationBox);}
    recommendationBox.replaceChildren();
    const lastViewed=recent[0]&&projects.find(p=>p.name===recent[0].name);
    if(lastViewed){const interests=new Set([lastViewed.language,...(lastViewed.topics||[])].filter(Boolean).map(x=>x.toLowerCase()));const suggestions=projects.filter(p=>p.name!==lastViewed.name&&[p.language,...(p.topics||[])].filter(Boolean).some(x=>interests.has(x.toLowerCase()))).slice(0,3);if(suggestions.length)recommendationBox.append(element("h2","","Recommended for you"),...suggestions.map(p=>{const a=element("a","",p.name);a.href=p.link||"#projects";return a;}));}
    let compareBar=document.getElementById("projectCompareBar");if(!compareBar){compareBar=element("div","project-compare-bar");compareBar.id="projectCompareBar";grid.after(compareBar);}
    compareBar.replaceChildren();
    const chosen=projects.filter(p=>selectedNames.has(p.name));
    window.renderComparisonSelection?.(compareBar,chosen,
      name=>{selectedNames.delete(name);clearComparisonUrl();render();(compareBar.querySelector("button")||search).focus();},
      ()=>{selectedNames.clear();clearComparisonUrl();render();search.focus();},
      ()=>window.showProjectComparison?.(chosen));
    grid.querySelectorAll("[data-compare-project]").forEach(input=>{input.checked=selectedNames.has(input.value);});
    if(!visible.length){
      const filtered=Boolean(query||sharedProject||onlyFavorites||languageFilter?.element.value||topicFilter?.element.value||statusFilter?.element.value);
      window.renderCatalogEmpty?.(grid,filtered,()=>{reset.click();search.focus();});
    }
    window.dispatchEvent(new Event("portfolio:projects-ready"));
  }
  grid.addEventListener("change",event=>{const input=event.target.closest("[data-compare-project]");if(!input)return;if(input.checked)selectedNames.add(input.value);else selectedNames.delete(input.value);clearComparisonUrl();const name=input.value;render();[...grid.querySelectorAll("[data-compare-project]")].find(el=>el.value===name)?.focus();});
  size.addEventListener("change",()=>{pageSize=Number(size.value);saveDisplay();page=0;render();});
  reset.addEventListener("click",()=>{statusFilter?.reset();topicFilter?.reset();languageFilter?.reset();clearShared();search.value="";onlyFavorites=false;favoritesOnly.setAttribute("aria-pressed","false");page=0;render();});
  random.addEventListener("click",()=>{if(!projects.length){status.textContent="No projects available.";return;}const p=projects[Math.floor(Math.random()*projects.length)];const dialog=document.createElement("dialog");const close=element("button","","Close");close.type="button";close.addEventListener("click",()=>dialog.close());dialog.append(element("h2","",p.name),element("p","",p.description||""));if(p.link){const a=element("a","","Explore project");a.href=p.link;dialog.append(a);}dialog.append(close);document.body.append(dialog);dialog.addEventListener("close",()=>dialog.remove(),{once:true});dialog.showModal();});
  exportFavorites.addEventListener("click",()=>{const favorites=projects.filter(p=>window.portfolioTools?.isFavorite(p.name));if(!favorites.length){status.textContent="Save a favorite before exporting.";return;}const content=favorites.map(p=>p.name+"\n"+(p.description||"")+"\n"+(p.link||"")).join("\n\n");const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="favorite-projects.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  search.addEventListener("input",()=>{clearShared();page=0;render();});
  window.addEventListener("popstate",()=>{sharedProject=new URL(location.href).searchParams.get("project")||"";restoreFilters();selectedNames.clear();readComparison().forEach(name=>selectedNames.add(name));page=0;render();}); sort.addEventListener("change",()=>{saveDisplay();page=0;render();});
  favoritesOnly.addEventListener("click",()=>{onlyFavorites=!onlyFavorites;page=0;favoritesOnly.setAttribute("aria-pressed",String(onlyFavorites));render();});
  window.addEventListener("portfolio:favorites-changed",()=>{if(onlyFavorites)render();});
  const cached=(()=>{try{return window.projectCatalogCache.read(sessionStorage)}catch{return {projects:null,updatedAt:0}}})();
  if(Array.isArray(cached.projects)){projects=cached.projects;lastUpdated=cached.updatedAt;render();}
  let loading=false;
  async function refreshCatalog(){
    if(loading)return;
    loading=true;refreshButton.disabled=true;
    status.textContent=projects.length?"Refreshing projects…":"Loading projects…";
    try{
      projects=await window.loadProjectCatalog(fetch,`${apiBase}/api/public/projects`);
      lastUpdated=Date.now();try{window.projectCatalogCache.write(sessionStorage,projects,lastUpdated);}catch{}
      render();
    }catch{
      if(!projects.length)grid.replaceChildren();
      status.textContent=projects.length?"Showing saved projects. Live refresh failed.":"Could not load projects.";
      const retry=element("button","catalog-retry","Retry");retry.type="button";
      retry.addEventListener("click",refreshCatalog);status.append(" ",retry);
    }finally{
      loading=false;refreshButton.disabled=false;window.PORTFOLIO_CATALOG_PENDING=false;
      window.dispatchEvent(new Event("portfolio:projects-ready"));
    }
  }
  refreshCatalog();
})();
