(() => {
  'use strict';
  const initializeFilters = () => {

  const projectsGrid = document.querySelector('.projects-grid');
  if (!projectsGrid) return;

  const cards = [...projectsGrid.querySelectorAll('.project-card')];
  const sectionHeading = document.querySelector('.section-head');
  if (!cards.length || !sectionHeading) return;

  const filters = [
    { label: 'All projects', category: 'all' },
    { label: 'AI product', category: 'ai product' },
    { label: 'Portfolio', category: 'portfolio' },
    { label: 'Frontend', category: 'frontend' },
    { label: 'UX', category: 'ux' }
  ];

  const style = document.createElement('style');
  style.textContent = `
    .project-filter-tools { display: grid; gap: 14px; margin: 0 0 18px; }
    .project-filter-list { display: flex; flex-wrap: wrap; gap: 9px; }
    .project-filter-button {
      min-height: 40px; padding: 8px 14px; border: 1px solid var(--line);
      border-radius: 999px; color: var(--muted); background: var(--panel-soft);
      font: inherit; font-size: .84rem; font-weight: 700; cursor: pointer;
      transition: color .18s ease, border-color .18s ease, background .18s ease, transform .18s ease;
    }
    .project-filter-button:hover { transform: translateY(-1px); color: var(--text); border-color: var(--primary); }
    .project-filter-button[aria-pressed="true"] {
      color: #07111f; border-color: transparent;
      background: linear-gradient(120deg, var(--primary), #4ec8ff 50%, #8b5cf6);
    }
    .project-filter-search {
      width: min(100%, 380px); min-height: 44px; padding: 10px 14px;
      border: 1px solid var(--line); border-radius: 12px; color: var(--text);
      background: var(--panel); font: inherit;
    }
    .project-filter-search::placeholder { color: var(--muted); }
    .project-filter-search:focus-visible, .project-filter-button:focus-visible {
      outline: 3px solid color-mix(in srgb, var(--primary) 40%, transparent); outline-offset: 2px;
    }
    .project-filter-count { margin: 0; min-height: 1.4em; color: var(--muted); font-size: .84rem; }
    .project-filter-empty {
      grid-column: 1 / -1; margin: 0; padding: 22px; border: 1px dashed var(--line);
      border-radius: 18px; color: var(--muted); text-align: center; background: var(--panel-soft);
    }
    .project-card[hidden] { display: none; }
    .projects-grid[data-view='list'] { display: grid; grid-template-columns: 1fr; }
    .projects-grid[data-view='list'] .project-card { display: grid; grid-template-columns: minmax(140px, .35fr) 1fr; align-items: start; }
    .projects-grid[data-view='list'] .project-card > * { grid-column: 2; }
    .projects-grid[data-view='list'] .project-card .project-top { grid-column: 1; grid-row: 1 / span 4; }
    .back-to-top {
      position: fixed; right: max(20px, env(safe-area-inset-right));
      bottom: max(20px, env(safe-area-inset-bottom)); z-index: 20;
      width: 48px; height: 48px; display: grid; place-items: center;
      border: 1px solid var(--line); border-radius: 16px;
      color: #07111f; background: linear-gradient(120deg, var(--primary), #4ec8ff 50%, #8b5cf6);
      box-shadow: 0 8px 24px rgba(0, 0, 0, .24); font: inherit; font-size: 1.35rem;
      font-weight: 800; cursor: pointer; transition: transform .18s ease, box-shadow .18s ease;
    }
    .back-to-top:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(0, 0, 0, .3); }
    .back-to-top:focus-visible { outline: 3px solid var(--primary); outline-offset: 3px; }
    .back-to-top[hidden] { display: none; }
    @media (prefers-reduced-motion: reduce) {
      .project-filter-button, .back-to-top { transition: none; }
      .project-filter-button:hover, .back-to-top:hover { transform: none; }
    }
  `;
  document.head.appendChild(style);

  const tools = document.createElement('div');
  tools.className = 'project-filter-tools';

  const buttonList = document.createElement('div');
  buttonList.className = 'project-filter-list';
  buttonList.setAttribute('role', 'group');
  buttonList.setAttribute('aria-label', 'Filter projects by category');

  const search = document.createElement('input');
  search.className = 'project-filter-search';
  search.type = 'search';
  search.placeholder = 'Search projects';
  search.setAttribute('aria-label', 'Search project names, descriptions, and skills');
  search.autocomplete = 'off';

  const count = document.createElement('p');
  count.className = 'project-filter-count';
  count.setAttribute('aria-live', 'polite');
  count.setAttribute('aria-atomic', 'true');

  const empty = document.createElement('p');
  empty.className = 'project-filter-empty';
  empty.textContent = 'No projects match your filters. Try another category or search term.';
  empty.hidden = true;

  const reset = document.createElement('button');
  reset.className = 'project-filter-button'; reset.type = 'button'; reset.textContent = 'Clear filters';
  reset.addEventListener('click', () => { selectedCategory = 'all'; search.value = ''; buttonList.querySelectorAll('button').forEach((item, i) => item.setAttribute('aria-pressed', String(i === 0))); updateProjects(); search.focus(); });
  const viewToggle = document.createElement('button');
  viewToggle.className = 'project-filter-button'; viewToggle.type = 'button'; viewToggle.textContent = 'List view'; viewToggle.setAttribute('aria-pressed', 'false');
  viewToggle.addEventListener('click', () => { const list = projectsGrid.dataset.view !== 'list'; projectsGrid.dataset.view = list ? 'list' : 'grid'; viewToggle.textContent = list ? 'Grid view' : 'List view'; viewToggle.setAttribute('aria-pressed', String(list)); });
  tools.append(buttonList, search, reset, viewToggle, count);
  sectionHeading.insertAdjacentElement('afterend', tools);
  projectsGrid.insertAdjacentElement('beforeend', empty);

  const backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.type = 'button';
  backToTop.textContent = '↑';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.title = 'Back to top';
  backToTop.hidden = true;
  document.body.appendChild(backToTop);

  function updateBackToTop() {
    backToTop.hidden = window.scrollY < 400;
  }

  window.addEventListener('scroll', updateBackToTop, { passive: true });
  backToTop.addEventListener('click', () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo(0, 0);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const projectData = cards.map((card) => {
    const badge = card.querySelector('.project-badge')?.textContent.trim() || '';
    const tags = [...card.querySelectorAll('.project-tags span')].map((tag) => tag.textContent.trim());
    const searchableText = card.textContent.toLocaleLowerCase();
    const categories = new Set([badge, ...tags].map((value) => value.toLocaleLowerCase()));
    return { card, categories, searchableText };
  });

  const initialParams = new URLSearchParams(window.location.search);
  let selectedCategory = filters.some((item) => item.category === initialParams.get('category')) ? initialParams.get('category') : 'all';
  search.value = initialParams.get('q') || '';

  function updateProjects() {
    const query = search.value.trim().toLocaleLowerCase();
    let visibleCount = 0;

    projectData.forEach(({ card, categories, searchableText }) => {
      const matchesCategory = selectedCategory === 'all' || categories.has(selectedCategory);
      const matchesSearch = !query || searchableText.includes(query);
      const visible = matchesCategory && matchesSearch;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    empty.hidden = visibleCount > 0;
    count.textContent = `Showing ${visibleCount} of ${cards.length} project${cards.length === 1 ? '' : 's'}.`;
    const params = new URLSearchParams(window.location.search);
    selectedCategory === 'all' ? params.delete('category') : params.set('category', selectedCategory);
    search.value ? params.set('q', search.value) : params.delete('q');
    const queryString = params.toString();
    window.history.replaceState({}, '', `${window.location.pathname}${queryString ? `?${queryString}` : ''}${window.location.hash}`);
  }

  filters.forEach(({ label, category }, index) => {
    const button = document.createElement('button');
    button.className = 'project-filter-button';
    button.type = 'button';
    const categoryCount = category === 'all' ? cards.length : projectData.filter((item) => item.categories.has(category)).length;
    button.textContent = `${label} (${categoryCount})`;
    button.setAttribute('aria-pressed', String(index === 0));
    button.addEventListener('click', () => {
      selectedCategory = category;
      buttonList.querySelectorAll('button').forEach((item) => {
        item.setAttribute('aria-pressed', String(item === button));
      });
      updateProjects();
    });
    buttonList.appendChild(button);
  });

  search.addEventListener('input', updateProjects);
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (event.key === '/' && target?.tagName !== 'INPUT' && target?.tagName !== 'TEXTAREA') { event.preventDefault(); search.focus(); }
    if (event.key === 'Escape' && target === search && search.value) { search.value = ''; updateProjects(); }
  });
  updateProjects();
  };
  if (window.PORTFOLIO_CATALOG_PENDING) window.addEventListener('portfolio:projects-ready', initializeFilters, { once: true });
  else initializeFilters();
})();
