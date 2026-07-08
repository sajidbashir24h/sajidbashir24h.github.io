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
  document.querySelectorAll('[data-proof-gallery]').forEach(gallery => {
    const slides = [...gallery.querySelectorAll('[data-proof-slide]')];
    const previous = gallery.querySelector('[data-proof-previous]');
    const next = gallery.querySelector('[data-proof-next]');
    const current = gallery.querySelector('[data-proof-current]');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let index = 0;
    let timer;
    const show = value => {
      index = (value + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => { slide.hidden = slideIndex !== index; });
      if (current) current.textContent = String(index + 1);
    };
    const stop = () => { clearInterval(timer); timer = undefined; };
    const start = () => {
      if (reduceMotion || slides.length < 2 || timer) return;
      timer = setInterval(() => show(index + 1), 6000);
    };
    previous?.addEventListener('click', () => { show(index - 1); stop(); });
    next?.addEventListener('click', () => { show(index + 1); stop(); });
    gallery.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); stop(); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); stop(); }
    });
    gallery.addEventListener('mouseenter', stop);
    gallery.addEventListener('mouseleave', start);
    gallery.addEventListener('focusin', stop);
    gallery.addEventListener('focusout', start);
    show(0);
    start();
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
  const count = filter.querySelector('[data-result-count]');
  const empty = document.querySelector('[data-empty-state]');
  const loader = document.querySelector('[data-project-loader]');
  const loadMore = loader?.querySelector('[data-project-load-more]');
  const loadStatus = loader?.querySelector('[data-project-load-status]');
  const inlineCatalog = document.querySelector('[data-project-catalog-inline]');
  const pageSize = Math.max(1, Number(filter.dataset.pageSize) || 6);
  const total = Math.max(0, Number(filter.dataset.total) || 0);
  const params = new URLSearchParams(location.search);
  let visibleLimit = pageSize;
  let catalogPromise;
  let projects = [];
  let categoryLabels = {};
  let projectPeriods = {};
  let featuredIds = [];
  let technologyAliases = {};
  let timer;

  if ([...categorySelect.options].some(option => option.value === params.get('category'))) categorySelect.value = params.get('category');
  if ([...technologySelect.options].some(option => option.value === params.get('technology'))) technologySelect.value = params.get('technology');
  if (params.get('q')) search.value = params.get('q');

  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
  const formatDate = value => {
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.valueOf()) ? value : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  };
  const projectChronology = project => {
    const period = String(project.project_period || projectPeriods[project.id] || '');
    const years = period.match(/\d{4}/g);
    return years?.length ? Number(years[years.length - 1]) : 0;
  };
  const cardTitle = value => String(value || '')
    .replace(/^(Building|Engineering|Designing|Creating|Scaling|Evolving|Orchestrating|Connecting|Delivering|Modernizing|Architecting|Integrating|Customizing|Launching|Operating|Composing|Coordinating|Blending)\s+/i, '')
    .replace(/^(an|a|the)\s+/i, '');
  const canonicalTechnologies = values => [...new Set((values || []).map(value => technologyAliases[value] || value))];
  const projectCard = project => {
    const technologies = canonicalTechnologies(Array.isArray(project.technologies) ? project.technologies : []);
    const capabilities = Array.isArray(project.capabilities) ? project.capabilities : [];
    const industries = Array.isArray(project.industries) ? project.industries : [];
    const label = categoryLabels[project.category] || project.category || 'Architecture';
    const projectPeriod = project.project_period || projectPeriods[project.id] || 'See case study';
    const years = String(projectPeriod).match(/\d{4}/g);
    const completionYear = years?.at(-1) || projectPeriod;
    const title = project.card_title || cardTitle(project.title);
    const isFeatured = featuredIds.includes(project.id);
    const searchable = [
      project.title,
      project.card_title,
      project.id,
      project.category,
      project.detail_url,
      project.summary,
      ...technologies,
      ...capabilities,
      ...industries
    ].filter(Boolean).join(' ').toLowerCase();
    return `<article class="architecture-project-card" data-project-card data-category="${escapeHTML(project.category)}" data-technologies="${escapeHTML(technologies.join('|').toLowerCase())}" data-featured="${isFeatured}" data-date="${escapeHTML(completionYear)}" data-title="${escapeHTML(title.toLowerCase())}" data-search="${escapeHTML(searchable)}">
      <div class="architecture-card-top"><span>${escapeHTML(label)}</span>${isFeatured ? '<b>Featured</b>' : ''}</div>
      <p class="architecture-card-date"><span>Completed ${escapeHTML(completionYear)}</span></p>
      <h3><a href="${escapeHTML(project.detail_url)}">${escapeHTML(title)}</a></h3><p class="architecture-card-summary">${escapeHTML(project.summary)}</p>
      <div class="tag-row architecture-tech-tags">${technologies.slice(0, 5).map(item => `<span>${escapeHTML(item)}</span>`).join('')}</div>
      <div class="tag-row architecture-capability-tags">${capabilities.slice(0, 2).map(item => `<span>${escapeHTML(item)}</span>`).join('')}</div>
      <a class="text-link" href="${escapeHTML(project.detail_url)}" aria-label="View case study: ${escapeHTML(title)}">View Case Study →</a>
    </article>`;
  };

  const hydrateCatalog = catalog => {
    projects = (Array.isArray(catalog.projects) ? catalog.projects : []).filter(project => project.status === 'published');
    categoryLabels = Object.fromEntries((catalog.categories || []).map(category => [category.slug, category.label]));
    projectPeriods = catalog.project_periods || {};
    featuredIds = catalog.featured_projects || [];
    technologyAliases = catalog.technology_aliases || {};
    return projects;
  };

  const loadCatalog = () => {
    if (catalogPromise) return catalogPromise;
    if (inlineCatalog?.textContent?.trim()) {
      try {
        catalogPromise = Promise.resolve(hydrateCatalog(JSON.parse(inlineCatalog.textContent)));
        return catalogPromise;
      } catch {
        catalogPromise = undefined;
      }
    }
    grid?.setAttribute('aria-busy', 'true');
    if (loadMore) loadMore.disabled = true;
    if (loadStatus) loadStatus.textContent = 'Loading case-study index…';
    catalogPromise = fetch(filter.dataset.catalogUrl, { headers: { Accept: 'application/json' } })
      .then(response => { if (!response.ok) throw new Error(`Catalogue request failed: ${response.status}`); return response.json(); })
      .then(hydrateCatalog)
      .catch(error => {
        catalogPromise = undefined;
        if (loadStatus) loadStatus.textContent = 'The catalogue could not be loaded. Please try again.';
        throw error;
      })
      .finally(() => { grid?.removeAttribute('aria-busy'); if (loadMore) loadMore.disabled = false; });
    return catalogPromise;
  };

  const updateUrl = () => {
    const url = new URL(location.href);
    const values = { q: search.value.trim(), category: categorySelect.value, technology: technologySelect.value };
    Object.entries(values).forEach(([key, value]) => value && value !== 'all' ? url.searchParams.set(key, value) : url.searchParams.delete(key));
    history.replaceState({}, '', url);
  };

  const apply = async ({ resetLimit = false, scroll = false } = {}) => {
    if (resetLimit) visibleLimit = pageSize;
    try { await loadCatalog(); } catch { return; }
    const query = search.value.trim().toLowerCase();
    const category = categorySelect.value;
    const technology = technologySelect.value;
    const matches = projects.filter(project => {
      const technologies = canonicalTechnologies(project.technologies || []).map(value => String(value).toLowerCase());
      const searchable = [
        project.title,
        project.card_title,
        project.id,
        project.category,
        project.detail_url,
        project.summary,
        ...(project.technologies || []),
        ...(project.capabilities || []),
        ...(project.industries || [])
      ].filter(Boolean).join(' ').toLowerCase();
      return (category === 'all' || project.category === category) && (technology === 'all' || technologies.includes(technology)) && (!query || searchable.includes(query));
    });
    matches.sort((a, b) => {
      if (sortSelect.value === 'title') return String(a.title).localeCompare(String(b.title));
      if (sortSelect.value === 'featured') return Number(featuredIds.includes(b.id)) - Number(featuredIds.includes(a.id)) || projectChronology(b) - projectChronology(a);
      return projectChronology(b) - projectChronology(a) || String(a.title).localeCompare(String(b.title));
    });
    const visible = matches.slice(0, visibleLimit);
    grid.innerHTML = visible.map(projectCard).join('');
    count.textContent = matches.length;
    empty.hidden = matches.length !== 0;
    if (loader) loader.hidden = visible.length >= matches.length || matches.length === 0;
    if (loadStatus) loadStatus.textContent = `Showing ${visible.length} of ${matches.length}`;
    domainButtons.forEach(button => button.classList.toggle('is-active', category !== 'all' && button.dataset.architectureDomain === category));
    updateUrl();
    if (scroll) document.querySelector('.architecture-catalog')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  const clear = () => { search.value = ''; categorySelect.value = 'all'; technologySelect.value = 'all'; sortSelect.value = 'featured'; apply({ resetLimit: true }); };
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => apply({ resetLimit: true }), 140); });
  categorySelect.addEventListener('change', () => apply({ resetLimit: true }));
  technologySelect.addEventListener('change', () => apply({ resetLimit: true }));
  sortSelect.addEventListener('change', () => apply({ resetLimit: true }));
  clearButtons.forEach(button => button.addEventListener('click', clear));
  domainButtons.forEach(button => button.addEventListener('click', () => { categorySelect.value = button.dataset.architectureDomain; apply({ resetLimit: true, scroll: true }); }));
  loadMore?.addEventListener('click', () => { visibleLimit += pageSize; apply(); });

  if (params.get('q') || params.get('category') || params.get('technology')) apply({ resetLimit: true });
  else {
    count.textContent = String(total);
    if (loadStatus) loadStatus.textContent = `Showing ${grid?.children.length || 0} of ${total}`;
  }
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
  const grid = document.querySelector('.insights-grid');
  const count = filter.querySelector('[data-insights-count]');
  const empty = document.querySelector('[data-insights-empty]');
  const loader = document.querySelector('[data-insights-loader]');
  const loadMore = loader?.querySelector('[data-insights-load-more]');
  const loadStatus = loader?.querySelector('[data-insights-load-status]');
  const pageSize = Math.max(1, Number(filter.dataset.pageSize) || 6);
  const total = Math.max(0, Number(filter.dataset.total) || 0);
  const params = new URLSearchParams(location.search);
  let visibleLimit = pageSize;
  let catalogPromise;
  let insights = [];
  let timer;

  if (params.get('q')) search.value = params.get('q');
  if ([...select.options].some(option => option.value === params.get('category'))) select.value = params.get('category');

  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
  const formatDate = value => {
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.valueOf()) ? value : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  };
  const insightCard = insight => {
    const tags = Array.isArray(insight.tags) ? insight.tags : [];
    const external = /^https?:\/\//i.test(insight.read_more_url || '');
    const target = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    const arrow = external ? '↗' : '→';
    const featured = insight.featured || insight.showHomePage;
    const period = insight.project_period || String(insight.date || '').slice(0, 4);
    const githubLink = insight.github_url
      ? `<a class="text-link insight-source-code" href="${escapeHTML(insight.github_url)}" target="_blank" rel="noopener noreferrer">GitHub Source ↗</a>`
      : '';
    return `<article class="insight-card ${external ? 'insight-card-external' : 'insight-card-local'}" data-insight-card data-publication="${escapeHTML(insight.category)}" data-featured="${Boolean(featured)}" data-date="${escapeHTML(insight.date)}">
      <div class="insight-card-meta">${insight.source === 'Local' ? '' : `<span class="insight-source">${escapeHTML(insight.source)}</span>`}${featured ? '<b class="insight-featured">Featured</b>' : ''}<time datetime="${escapeHTML(insight.date)}">${escapeHTML(period)}</time></div>
      <p class="insight-publication">${escapeHTML(insight.category)}</p>
      <h3><a href="${escapeHTML(insight.read_more_url)}"${target}>${escapeHTML(insight.title)}</a></h3>
      <p>${escapeHTML(insight.summary)}</p>
      <div class="tag-row">${tags.slice(0, 4).map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</div>
      <a class="text-link" href="${escapeHTML(insight.read_more_url)}"${target} aria-label="Read insight: ${escapeHTML(insight.title)}${external ? ` on ${escapeHTML(insight.source)}` : ''}">Read Insight ${arrow}</a>${githubLink}
    </article>`;
  };

  const loadCatalog = () => {
    if (catalogPromise) return catalogPromise;
    grid?.setAttribute('aria-busy', 'true');
    if (loadMore) loadMore.disabled = true;
    if (loadStatus) loadStatus.textContent = 'Loading insight index…';
    catalogPromise = fetch(filter.dataset.catalogUrl, { headers: { Accept: 'application/json' } })
      .then(response => { if (!response.ok) throw new Error(`Insight request failed: ${response.status}`); return response.json(); })
      .then(data => { insights = Array.isArray(data) ? data : []; return insights; })
      .catch(error => {
        catalogPromise = undefined;
        if (loadStatus) loadStatus.textContent = 'The insight index could not be loaded. Please try again.';
        throw error;
      })
      .finally(() => { grid?.removeAttribute('aria-busy'); if (loadMore) loadMore.disabled = false; });
    return catalogPromise;
  };

  const apply = async ({ resetLimit = false } = {}) => {
    if (resetLimit) visibleLimit = pageSize;
    try { await loadCatalog(); } catch { return; }
    const query = (search?.value || '').trim().toLowerCase();
    const publication = select?.value || 'all';
    const matches = insights.filter(insight => {
      const searchable = [insight.title, insight.summary, insight.category, insight.source, ...(insight.tags || [])].join(' ').toLowerCase();
      return (publication === 'all' || insight.category === publication) && (!query || searchable.includes(query));
    });
    matches.sort((a, b) => Number(Boolean(b.featured || b.showHomePage)) - Number(Boolean(a.featured || a.showHomePage)) || String(b.date).localeCompare(String(a.date)));
    const visible = matches.slice(0, visibleLimit);
    grid.innerHTML = visible.map(insightCard).join('');
    if (count) count.textContent = String(matches.length);
    if (empty) empty.hidden = matches.length !== 0;
    if (loader) loader.hidden = visible.length >= matches.length || matches.length === 0;
    if (loadStatus) loadStatus.textContent = `Showing ${visible.length} of ${matches.length}`;
    const url = new URL(location.href);
    const queryValue = search.value.trim();
    if (queryValue) url.searchParams.set('q', queryValue); else url.searchParams.delete('q');
    if (publication !== 'all') url.searchParams.set('category', publication); else url.searchParams.delete('category');
    history.replaceState({}, '', url);
  };

  search?.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => apply({ resetLimit: true }), 140); });
  select?.addEventListener('change', () => apply({ resetLimit: true }));
  loadMore?.addEventListener('click', () => { visibleLimit += pageSize; apply(); });
  if (count) count.textContent = String(total);
  if (loadStatus) loadStatus.textContent = `Showing ${grid?.children.length || 0} of ${total}`;
  if (params.get('q') || params.get('category')) apply({ resetLimit: true });
})();

(() => {
  const calculator = document.querySelector('[data-ai-cost-calculator]');
  if (!calculator) return;
  const field = name => calculator.querySelector(`[data-cost-${name}]`);
  const inputTokens = field('input-tokens');
  const outputTokens = field('output-tokens');
  const inputRate = field('input-rate');
  const outputRate = field('output-rate');
  const cacheShare = field('cache-share');
  const cacheRate = field('cache-rate');
  const requests = field('requests');
  const successRate = field('success-rate');
  const money = (value, digits = 4) => `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: value < 1 ? digits : 0, maximumFractionDigits: value < 1 ? digits : 0 })}`;

  const calculate = () => {
    const input = Math.max(0, Number(inputTokens.value) || 0);
    const output = Math.max(0, Number(outputTokens.value) || 0);
    const inRate = Math.max(0, Number(inputRate.value) || 0);
    const outRate = Math.max(0, Number(outputRate.value) || 0);
    const cache = Math.min(1, Math.max(0, (Number(cacheShare.value) || 0) / 100));
    const cachedMultiplier = Math.min(1, Math.max(0, (Number(cacheRate.value) || 0) / 100));
    const volume = Math.max(0, Number(requests.value) || 0);
    const acceptance = Math.min(1, Math.max(.01, (Number(successRate.value) || 1) / 100));
    const uncachedCost = ((input * inRate) + (output * outRate)) / 1e6;
    const requestCost = (((input * (1 - cache)) * inRate) + ((input * cache) * inRate * cachedMultiplier) + (output * outRate)) / 1e6;
    const monthly = requestCost * volume;
    const saving = uncachedCost > 0 ? (1 - requestCost / uncachedCost) * 100 : 0;
    field('cache-label').textContent = `${Math.round(cache * 100)}%`;
    field('cache-rate-label').textContent = `${Math.round(cachedMultiplier * 100)}%`;
    field('success-label').textContent = `${Math.round(acceptance * 100)}%`;
    field('request').textContent = money(requestCost);
    field('monthly').textContent = money(monthly, 2);
    field('success').textContent = money(requestCost / acceptance);
    field('saving').textContent = `${saving.toFixed(1)}%`;
  };

  calculator.querySelectorAll('input').forEach(input => input.addEventListener('input', calculate));
  calculate();
})();

(() => {
  const atlas = document.querySelector('[data-capability-atlas]');
  if (!atlas) return;
  const filters = [...atlas.querySelectorAll('[data-capability-filter]')];
  const cards = [...atlas.querySelectorAll('[data-capability-card]')];
  const count = atlas.querySelector('[data-capability-count]');

  const apply = category => {
    let visible = 0;
    filters.forEach(button => button.classList.toggle('is-active', button.dataset.capabilityFilter === category));
    cards.forEach(card => {
      card.hidden = category !== 'all' && card.dataset.capabilityCard !== category;
      card.classList.remove('is-expanded');
      if (!card.hidden) visible++;
    });
    if (count) count.textContent = String(visible);
  };

  filters.forEach(button => button.addEventListener('click', () => apply(button.dataset.capabilityFilter)));
  cards.forEach(card => {
    const toggle = () => card.classList.toggle('is-expanded');
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', event => {
      if (!['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      toggle();
    });
  });
})();

(() => {
  const lab = document.querySelector('[data-product-lab]');
  if (!lab) return;

  const tabs = [...lab.querySelectorAll('[data-product-tab]')];
  const panels = [...lab.querySelectorAll('[data-product-panel]')];
  const device = lab.querySelector('[data-product-device]');
  const title = lab.querySelector('[data-product-window-title]');
  const replay = lab.querySelector('[data-product-replay]');

  const select = (name, focus = false) => {
    tabs.forEach(tab => {
      const active = tab.dataset.productTab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    });
    panels.forEach(panel => {
      const active = panel.dataset.productPanel === name;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    if (title) title.textContent = `${name}.workspace`;
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab.dataset.productTab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      select(tabs[next].dataset.productTab, true);
    });
  });

  replay?.addEventListener('click', () => {
    const active = panels.find(panel => !panel.hidden);
    if (!active || !device) return;
    device.classList.remove('is-replaying');
    void device.offsetWidth;
    device.classList.add('is-replaying');
    active.classList.remove('is-active');
    void active.offsetWidth;
    active.classList.add('is-active');
  });
})();
