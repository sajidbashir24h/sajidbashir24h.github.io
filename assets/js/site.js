(() => {
  const backToTop = document.querySelector('[data-back-to-top]');
  if (backToTop) {
    const updateBackToTop = () => backToTop.classList.toggle('is-visible', window.scrollY > 520);
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    backToTop.addEventListener('click', () => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
    updateBackToTop();
  }

  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.primary-nav');
  if (toggle && nav) toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

})();

(() => {
  const command = document.querySelector('[data-home-command]');
  if (!command) return;
  const focusNodes = [...command.querySelectorAll('[data-home-focus]')];
  const label = command.querySelector('[data-home-terminal-label]');
  const code = command.querySelector('[data-home-terminal-code]');
  const canvas = command.querySelector('[data-home-network]');
  const context = canvas?.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = 0;
  let rotation;

  const selectFocus = index => {
    active = index;
    focusNodes.forEach((node, position) => node.classList.toggle('is-active', position === index));
    if (label) label.textContent = focusNodes[index].dataset.label;
    if (code) code.textContent = focusNodes[index].dataset.code;
  };
  focusNodes.forEach((node, index) => node.addEventListener('click', () => {
    clearInterval(rotation);
    selectFocus(index);
  }));
  if (!reducedMotion && focusNodes.length) rotation = setInterval(() => selectFocus((active + 1) % focusNodes.length), 4200);

  if (!canvas || !context) return;
  let width = 0;
  let height = 0;
  let animation;
  let visible = true;
  const points = Array.from({ length: 22 }, (_, index) => ({
    x: (index * 47 % 97) / 100,
    y: (index * 71 % 89) / 100,
    vx: ((index % 5) - 2) * .00008,
    vy: ((index % 7) - 3) * .00006,
  }));

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    width = command.clientWidth;
    height = command.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    points.forEach((point, index) => {
      if (!reducedMotion) {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > 1) point.vx *= -1;
        if (point.y < 0 || point.y > 1) point.vy *= -1;
      }
      const x = point.x * width;
      const y = point.y * height;
      context.beginPath();
      context.arc(x, y, index % 4 === 0 ? 2.2 : 1.4, 0, Math.PI * 2);
      context.fillStyle = index % 3 === 0 ? 'rgba(103,232,249,.75)' : 'rgba(129,140,248,.55)';
      context.fill();
      points.slice(index + 1).forEach(other => {
        const ox = other.x * width;
        const oy = other.y * height;
        const distance = Math.hypot(x - ox, y - oy);
        if (distance < 115) {
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(ox, oy);
          context.strokeStyle = `rgba(103,232,249,${(1 - distance / 115) * .22})`;
          context.lineWidth = .7;
          context.stroke();
        }
      });
    });
    if (!reducedMotion && visible) animation = requestAnimationFrame(draw);
  };

  new ResizeObserver(() => { resize(); if (reducedMotion) draw(); }).observe(command);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    cancelAnimationFrame(animation);
    if (visible) draw();
  }, { threshold: .05 }).observe(command);
  resize();
  draw();
})();

(() => {
  const filter = document.querySelector('[data-project-filter]');
  if (!filter) return;
  const search = filter.querySelector('[data-filter-search]');
  const categorySelect = filter.querySelector('[data-filter-category]');
  const technologySelect = filter.querySelector('[data-filter-technology]');
  const sortSelect = filter.querySelector('[data-filter-sort]');
  const clearButtons = [...document.querySelectorAll('[data-filter-clear], [data-empty-clear]')];
  const domainButtons = [...document.querySelectorAll('[data-architecture-domain]')];
  const grid = document.querySelector('[data-project-grid]');
  const cards = [...document.querySelectorAll('[data-project-card]')];
  const count = filter.querySelector('[data-result-count]');
  const empty = document.querySelector('[data-empty-state]');
  const pagination = document.querySelector('[data-project-pagination]');
  const previous = pagination?.querySelector('[data-project-prev]');
  const next = pagination?.querySelector('[data-project-next]');
  const pageLabel = pagination?.querySelector('[data-project-page]');
  const pagesLabel = pagination?.querySelector('[data-project-pages]');
  const pageSize = Number(filter.dataset.pageSize) || 12;
  const params = new URLSearchParams(location.search);
  let page = Math.max(1, Number(params.get('page')) || 1);
  let timer;

  if ([...categorySelect.options].some(option => option.value === params.get('category'))) categorySelect.value = params.get('category');
  if ([...technologySelect.options].some(option => option.value === params.get('technology'))) technologySelect.value = params.get('technology');
  if (params.get('q')) search.value = params.get('q');

  const updateUrl = () => {
    const url = new URL(location.href);
    const values = { q: search.value.trim(), category: categorySelect.value, technology: technologySelect.value, page: page > 1 ? String(page) : '' };
    Object.entries(values).forEach(([key, value]) => value && value !== 'all' ? url.searchParams.set(key, value) : url.searchParams.delete(key));
    history.replaceState({}, '', url);
  };

  const apply = ({ resetPage = false, scroll = false } = {}) => {
    if (resetPage) page = 1;
    const query = search.value.trim().toLowerCase();
    const category = categorySelect.value;
    const technology = technologySelect.value;
    const matches = cards.filter(card => {
      const categoryMatch = category === 'all' || card.dataset.category === category;
      const technologyMatch = technology === 'all' || card.dataset.technologies.split('|').includes(technology);
      return categoryMatch && technologyMatch && (!query || card.dataset.search.includes(query));
    });
    matches.sort((a, b) => {
      if (sortSelect.value === 'title') return a.dataset.title.localeCompare(b.dataset.title);
      if (sortSelect.value === 'featured') return Number(b.dataset.featured === 'true') - Number(a.dataset.featured === 'true') || b.dataset.date.localeCompare(a.dataset.date);
      return b.dataset.date.localeCompare(a.dataset.date);
    });
    matches.forEach(card => grid.appendChild(card));
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.min(page, pages);
    cards.forEach(card => { card.hidden = true; });
    matches.slice((page - 1) * pageSize, page * pageSize).forEach(card => { card.hidden = false; });
    count.textContent = matches.length;
    empty.hidden = matches.length !== 0;
    pagination.hidden = matches.length <= pageSize;
    pageLabel.textContent = page;
    pagesLabel.textContent = pages;
    previous.disabled = page === 1;
    next.disabled = page === pages;
    domainButtons.forEach(button => button.classList.toggle('is-active', category !== 'all' && button.dataset.architectureDomain === category));
    updateUrl();
    if (scroll) document.querySelector('.architecture-catalog')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  const clear = () => { search.value = ''; categorySelect.value = 'all'; technologySelect.value = 'all'; sortSelect.value = 'newest'; apply({ resetPage: true }); };
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => apply({ resetPage: true }), 120); });
  categorySelect.addEventListener('change', () => apply({ resetPage: true }));
  technologySelect.addEventListener('change', () => apply({ resetPage: true }));
  sortSelect.addEventListener('change', () => apply({ resetPage: true }));
  clearButtons.forEach(button => button.addEventListener('click', clear));
  domainButtons.forEach(button => button.addEventListener('click', () => { categorySelect.value = button.dataset.architectureDomain; apply({ resetPage: true, scroll: true }); }));
  previous?.addEventListener('click', () => { page--; apply({ scroll: true }); });
  next?.addEventListener('click', () => { page++; apply({ scroll: true }); });
  apply();
})();

(() => {
  const filter = document.querySelector('[data-service-filter]');
  if (!filter) return;

  const search = filter.querySelector('[data-service-search]');
  const select = filter.querySelector('[data-service-select]');
  const cards = [...document.querySelectorAll('[data-service-card]')];
  const categoryCards = [...document.querySelectorAll('[data-category-card]')];
  const categoryActions = [...document.querySelectorAll('[data-category-action]')];
  const orbitNodes = [...document.querySelectorAll('[data-orbit-category]')];
  const catalog = document.querySelector('.service-catalog');
  const count = filter.querySelector('[data-service-count]');
  const empty = document.querySelector('[data-service-empty]');
  let category = 'all';

  const apply = () => {
    const query = (search.value || '').trim().toLowerCase();
    let visible = 0;

    cards.forEach(card => {
      const categoryMatch = category === 'all' || card.dataset.category === category;
      const searchMatch = !query || card.dataset.search.includes(query);
      card.hidden = !(categoryMatch && searchMatch);
      if (!card.hidden) visible++;
    });

    if (count) count.textContent = visible;
    if (empty) empty.hidden = visible !== 0;

    if (select) select.value = category;
    categoryCards.forEach(card => card.classList.toggle('is-active', category !== 'all' && card.dataset.categoryCard === category));
    orbitNodes.forEach(node => node.classList.toggle('is-active', category !== 'all' && node.dataset.orbitCategory === category));
  };

  const setCategory = next => {
    category = next;
    apply();
  };

  const showCategory = next => {
    setCategory(next);
    catalog?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (select) select.addEventListener('change', () => setCategory(select.value));
  categoryCards.forEach(card => card.addEventListener('click', () => showCategory(card.dataset.categoryCard)));
  categoryActions.forEach(action => action.addEventListener('click', event => {
    event.stopPropagation();
    showCategory(action.dataset.categoryAction);
  }));
  orbitNodes.forEach(node => node.addEventListener('click', () => showCategory(node.dataset.orbitCategory)));
  search.addEventListener('input', apply);
  apply();
})();

(() => {
  const filter = document.querySelector('[data-insights-filter]');
  if (!filter) return;

  const search = filter.querySelector('[data-insights-search]');
  const select = filter.querySelector('[data-insights-select]');
  const cards = [...document.querySelectorAll('[data-insight-card]')];
  const count = filter.querySelector('[data-insights-count]');
  const empty = document.querySelector('[data-insights-empty]');
  const pagination = document.querySelector('[data-insights-pagination]');
  const previous = pagination?.querySelector('[data-insights-prev]');
  const next = pagination?.querySelector('[data-insights-next]');
  const pageLabel = pagination?.querySelector('[data-insights-page]');
  const pagesLabel = pagination?.querySelector('[data-insights-pages]');
  const pageSize = Math.max(1, Number(filter.dataset.pageSize) || 9);
  let page = 1;

  const apply = () => {
    const query = (search?.value || '').trim().toLowerCase();
    const publication = select?.value || 'all';
    const matches = cards.filter(card => {
      const sourceMatch = publication === 'all' || card.dataset.publication === publication;
      const searchMatch = !query || card.dataset.search.includes(query);
      return sourceMatch && searchMatch;
    });
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.min(page, pages);
    const visible = new Set(matches.slice((page - 1) * pageSize, page * pageSize));
    cards.forEach(card => { card.hidden = !visible.has(card); });
    if (count) count.textContent = String(matches.length);
    if (empty) empty.hidden = matches.length !== 0;
    if (pagination) pagination.hidden = matches.length <= pageSize;
    if (pageLabel) pageLabel.textContent = String(page);
    if (pagesLabel) pagesLabel.textContent = String(pages);
    if (previous) previous.disabled = page <= 1;
    if (next) next.disabled = page >= pages;
  };

  const changePage = direction => {
    page += direction;
    apply();
    document.querySelector('.insights-feed')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  search?.addEventListener('input', () => { page = 1; apply(); });
  select?.addEventListener('change', () => { page = 1; apply(); });
  previous?.addEventListener('click', () => changePage(-1));
  next?.addEventListener('click', () => changePage(1));
  apply();
})();
