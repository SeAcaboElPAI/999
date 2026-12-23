import { getToolById, getCategoryById } from './registry.js';

const FAV_KEY = '77:favorites';
const THEME_KEY = '77:theme';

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
    // ignore
  }
}

function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore
  }
  const icon = document.getElementById('shell-theme-icon');
  if (icon) icon.textContent = next === 'dark' ? '☀️' : '🌙';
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

let toastTimer = null;

export function showToast(message) {
  let toast = document.getElementById('shell-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'shell-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 1900);
}

export async function copyToClipboard(text, message = 'Copiado al portapapeles') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(message);
      return true;
    } catch {
      showToast('No se pudo copiar automáticamente');
      return false;
    } finally {
      ta.remove();
    }
  }
}

/**
 * Inicializa la cabecera común, metadatos y toggle de favorito/tema de una herramienta.
 * @param {string} toolId
 * @returns {import('./registry.js').Tool | null}
 */
export function initToolShell(toolId) {
  initTheme();
  const tool = getToolById(toolId);
  const category = tool ? getCategoryById(tool.category) : null;

  if (tool) {
    document.title = `${tool.name} — 77`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', tool.description);
  }

  // Cabecera superior
  const header = document.createElement('header');
  header.className = 'site-header';
  const headerInner = document.createElement('div');
  headerInner.className = 'container site-header__inner';

  const brand = document.createElement('a');
  brand.className = 'brand';
  brand.href = '../../index.html';
  const mark = document.createElement('span');
  mark.className = 'brand__mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = '77';
  const brandText = document.createElement('span');
  brandText.textContent = '77 ';
  const brandSub = document.createElement('span');
  brandSub.className = 'brand__sub';
  brandSub.textContent = '· Utilidades web';
  brandText.appendChild(brandSub);
  brand.append(mark, brandText);

  const actions = document.createElement('div');
  actions.className = 'header-actions';

  if (tool) {
    const favorites = readFavorites();
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'icon-btn';
    const updateFavBtn = () => {
      const isFav = favorites.has(tool.id);
      favBtn.setAttribute('aria-pressed', String(isFav));
      favBtn.textContent = isFav ? '★ Favorito' : '☆ Guardar';
    };
    updateFavBtn();
    favBtn.addEventListener('click', () => {
      if (favorites.has(tool.id)) {
        favorites.delete(tool.id);
        showToast('Quitada de favoritos');
      } else {
        favorites.add(tool.id);
        showToast('Añadida a favoritos');
      }
      saveFavorites(favorites);
      updateFavBtn();
    });
    actions.appendChild(favBtn);
  }

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'icon-btn';
  themeBtn.setAttribute('aria-label', 'Cambiar tema');
  const themeIcon = document.createElement('span');
  themeIcon.id = 'shell-theme-icon';
  themeIcon.setAttribute('aria-hidden', 'true');
  themeIcon.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
  themeBtn.appendChild(themeIcon);
  themeBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
  actions.appendChild(themeBtn);

  headerInner.append(brand, actions);
  header.appendChild(headerInner);
  document.body.prepend(header);

  // Encabezado de la herramienta dentro de main
  const main = document.querySelector('main');
  if (main && tool) {
    main.classList.add('container', 'tool-page');

    const back = document.createElement('a');
    back.className = 'tool-back';
    back.href = '../../index.html';
    back.textContent = '← Volver al catálogo';

    const hero = document.createElement('div');
    hero.className = 'tool-hero';
    const heroMain = document.createElement('div');
    heroMain.className = 'tool-hero__main';

    const iconBox = document.createElement('span');
    iconBox.className = 'tool-hero__icon';
    iconBox.setAttribute('aria-hidden', 'true');
    iconBox.textContent = tool.icon;

    const textWrap = document.createElement('div');
    const title = document.createElement('h1');
    title.className = 'tool-hero__title';
    title.textContent = tool.name;

    const desc = document.createElement('p');
    desc.className = 'tool-hero__desc';
    desc.textContent = tool.description;

    const meta = document.createElement('div');
    meta.className = 'tool-hero__meta';
    const catSpan = document.createElement('span');
    catSpan.textContent = category ? `${category.icon} ${category.label}` : tool.category;
    const badge = document.createElement('span');
    badge.className = `badge badge--${tool.status}`;
    badge.textContent = tool.status;
    meta.append(catSpan, badge);

    textWrap.append(title, desc, meta);
    heroMain.append(iconBox, textWrap);
    hero.appendChild(heroMain);

    main.prepend(hero);
    main.prepend(back);
  }

  return tool;
}

export function createToolPage(toolId, contentBuilder) {
  initToolShell(toolId);
  const root = document.getElementById('tool-root');
  if (root && typeof contentBuilder === 'function') {
    contentBuilder(root);
  }
}
