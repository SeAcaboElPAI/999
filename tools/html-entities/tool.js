import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const UNESC_MAP = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: '\u00a0' };

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
}

function unescapeHtml(s) {
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z0-9]+);/g, (full, entity) => {
    if (UNESC_MAP[entity]) return UNESC_MAP[entity];
    if (entity.startsWith('#x')) return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
    if (entity.startsWith('#')) return String.fromCodePoint(Number.parseInt(entity.slice(1), 10));
    return full;
  });
}

createToolPage('html-entities', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <button id="he-esc" class="btn btn--primary" type="button">Escapar →</button>
      <button id="he-unesc" class="btn" type="button">← Desescapar</button>
    </div>
    <div class="grid-2">
      <div class="field">
        <label class="field__label" for="he-raw">HTML / texto <button id="copy-raw" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="he-raw" class="textarea mono">&lt;div class="card"&gt;Hola &amp; bienvenido&lt;/div&gt;</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="he-ent">Entidades escapadas <button id="copy-ent" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="he-ent" class="textarea mono"></textarea>
      </div>
    </div>
  `;
  root.appendChild(panel);

  const rawEl = panel.querySelector('#he-raw');
  const entEl = panel.querySelector('#he-ent');
  rawEl.value = '<div class="card">Hola & bienvenido a "77"</div>';

  const doEsc = () => { entEl.value = escapeHtml(rawEl.value); };
  const doUnesc = () => { rawEl.value = unescapeHtml(entEl.value); };

  panel.querySelector('#he-esc').addEventListener('click', doEsc);
  panel.querySelector('#he-unesc').addEventListener('click', doUnesc);
  panel.querySelector('#copy-raw').addEventListener('click', () => copyToClipboard(rawEl.value, 'HTML copiado'));
  panel.querySelector('#copy-ent').addEventListener('click', () => copyToClipboard(entEl.value, 'Entidades copiadas'));
  doEsc();
});
