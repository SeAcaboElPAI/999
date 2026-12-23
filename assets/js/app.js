import { CATEGORIES, TOOLS, filterTools, getCategoryById } from './registry.js';

const FAV_KEY = '77:favorites';
const THEME_KEY = '77:theme';

const searchInput = document.getElementById('search-input');
const categoryFiltersEl = document.getElementById('category-filters');
const toolsGridEl = document.getElementById('tools-grid');
const resultsCountEl = document.getElementById('results-count');
const clearFiltersBtn = document.getElementById('clear-filters');
const favFilterBtn = document.getElementById('fav-filter-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIconEl = document.getElementById('theme-icon');
const footerStatsEl = document.getElementById('footer-stats');

let state = {
  query: '',
  category: 'todas',
  onlyFavorites: false,
};

function readFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveFavorites(favs) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
  } catch {
    // ignore storage quota errors
  }
}

const favorites = readFavorites();

function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  themeIconEl.textContent = next === 'dark' ? '☀️' : '🌙';
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore
  }
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    saved = null;
  }
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
}

function renderCategories() {
  categoryFiltersEl.replaceChildren();

  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = `chip${state.category === 'todas' ? ' is-active' : ''}`;
  allBtn.textContent = `Todas (${TOOLS.length})`;
  allBtn.setAttribute('role', 'tab');
  allBtn.setAttribute('aria-selected', String(state.category === 'todas'));
  allBtn.addEventListener('click', () => {
    state.category = 'todas';
    renderCategories();
    renderGrid();
  });
  categoryFiltersEl.appendChild(allBtn);

  for (const cat of CATEGORIES) {
    const count = TOOLS.filter((t) => t.category === cat.id).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip${state.category === cat.id ? ' is-active' : ''}`;
    btn.textContent = `${cat.icon} ${cat.label} (${count})`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(state.category === cat.id));
    btn.addEventListener('click', () => {
      state.category = cat.id;
      renderCategories();
      renderGrid();
    });
    categoryFiltersEl.appendChild(btn);
  }
}

function renderGrid() {
  let list = filterTools({ query: state.query, category: state.category });
  if (state.onlyFavorites) {
    list = list.filter((tool) => favorites.has(tool.id));
  }

  const hasFilters = Boolean(state.query.trim()) || state.category !== 'todas' || state.onlyFavorites;
  clearFiltersBtn.hidden = !hasFilters;
  favFilterBtn.setAttribute('aria-pressed', String(state.onlyFavorites));

  resultsCountEl.textContent =
    list.length === 1
      ? '1 herramienta encontrada'
      : `${list.length} de ${TOOLS.length} herramientas`;

  toolsGridEl.replaceChildren();

  if (list.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = state.onlyFavorites
      ? 'Todavía no tienes herramientas favoritas que coincidan con este filtro.'
      : 'No hay herramientas que coincidan con tu búsqueda.';
    toolsGridEl.appendChild(empty);
    return;
  }

  for (const tool of list) {
    const cat = getCategoryById(tool.category);
    const isFav = favorites.has(tool.id);

    const card = document.createElement('article');
    card.className = 'tool-card';

    const top = document.createElement('div');
    top.className = 'tool-card__top';

    const icon = document.createElement('span');
    icon.className = 'tool-card__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = tool.icon;

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `fav-btn${isFav ? ' is-fav' : ''}`;
    favBtn.setAttribute('aria-label', isFav ? `Quitar ${tool.name} de favoritos` : `Añadir ${tool.name} a favoritos`);
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (favorites.has(tool.id)) {
        favorites.delete(tool.id);
      } else {
        favorites.add(tool.id);
      }
      saveFavorites(favorites);
      renderGrid();
    });

    top.append(icon, favBtn);

    const link = document.createElement('a');
    link.className = 'tool-card__link';
    link.href = tool.path;

    const title = document.createElement('h2');
    title.className = 'tool-card__title';
    title.textContent = tool.name;

    const desc = document.createElement('p');
    desc.className = 'tool-card__desc';
    desc.textContent = tool.description;

    const footer = document.createElement('div');
    footer.className = 'tool-card__footer';

    const catLabel = document.createElement('span');
    catLabel.textContent = cat ? `${cat.icon} ${cat.label}` : tool.category;

    const badge = document.createElement('span');
    badge.className = `badge badge--${tool.status}`;
    badge.textContent = tool.status;

    footer.append(catLabel, badge);
    link.append(title, desc, footer);
    card.append(top, link);
    toolsGridEl.appendChild(card);
  }
}

initTheme();
renderCategories();
renderGrid();
footerStatsEl.textContent = `${TOOLS.length} herramientas · ${CATEGORIES.length} categorías`;

searchInput.addEventListener('input', () => {
  state.query = searchInput.value;
  renderGrid();
});

favFilterBtn.addEventListener('click', () => {
  state.onlyFavorites = !state.onlyFavorites;
  renderGrid();
});

clearFiltersBtn.addEventListener('click', () => {
  state = { query: '', category: 'todas', onlyFavorites: false };
  searchInput.value = '';
  renderCategories();
  renderGrid();
});

themeToggleBtn.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== searchInput && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? '')) {
    e.preventDefault();
    searchInput.focus();
  }
});
