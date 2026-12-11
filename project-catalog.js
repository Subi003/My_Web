(() => {
  "use strict";
  const apiBase = (window.PORTFOLIO_API_BASE || "").replace(/\/$/, "");
  const grid = document.querySelector(".projects-grid");
  if (!grid || !apiBase) return;
  window.PORTFOLIO_CATALOG_PENDING = true;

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
    const title = element("h3", "", project.name);
    const summary = element("p", "", project.description || "Project details coming soon.");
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
    return article;
  }

  fetch(`${apiBase}/api/public/projects`, { headers: { Accept: "application/json" }, cache: "no-store" })
    .then((response) => { if (!response.ok) throw new Error("Project catalog is unavailable."); return response.json(); })
    .then((result) => {
      if (!Array.isArray(result.projects)) throw new Error("Project catalog has an invalid format.");
      grid.replaceChildren(...result.projects.map(card));
      if (!result.projects.length) {
        const empty = element("p", "project-filter-empty", "New projects will appear here after their owner makes them visible.");
        grid.append(empty);
      }
    })
    .catch(() => {})
    .finally(() => {
      window.PORTFOLIO_CATALOG_PENDING = false;
      window.dispatchEvent(new Event("portfolio:projects-ready"));
    });
})();
