import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

function splitWords(text) {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const TRANSFORMS = [
  ['MAYÚSCULAS', (t) => t.toUpperCase()],
  ['minúsculas', (t) => t.toLowerCase()],
  ['Tipo título', (t) => t.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase())],
  ['Tipo oración', (t) => t.toLowerCase().replace(/(^\s*|[.!?]\s+)\p{L}/gu, (c) => c.toUpperCase())],
  ['camelCase', (t) => splitWords(t).map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join('')],
  ['PascalCase', (t) => splitWords(t).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('')],
  ['snake_case', (t) => splitWords(t).map((w) => w.toLowerCase()).join('_')],
  ['CONSTANT_CASE', (t) => splitWords(t).map((w) => w.toUpperCase()).join('_')],
  ['kebab-case', (t) => splitWords(t).map((w) => w.toLowerCase()).join('-')],
];

createToolPage('case-converter', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="field">
      <label class="field__label" for="case-in">Texto original</label>
      <textarea id="case-in" class="textarea" style="min-height:110px">Hola mundo desde 77 herramientas</textarea>
    </div>
    <div id="case-out" class="grid-2"></div>
  `;
  root.appendChild(panel);

  const inEl = panel.querySelector('#case-in');
  const outEl = panel.querySelector('#case-out');

  function render() {
    const val = inEl.value;
    outEl.replaceChildren();
    for (const [label, fn] of TRANSFORMS) {
      const converted = val ? fn(val) : '';
      const card = document.createElement('div');
      card.className = 'stat-card';
      const top = document.createElement('div');
      top.className = 'row row--between';
      top.style.marginBottom = '6px';
      const l = document.createElement('span');
      l.className = 'stat-card__label';
      l.style.margin = '0';
      l.textContent = label;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--sm';
      btn.textContent = 'Copiar';
      btn.addEventListener('click', () => copyToClipboard(converted, `${label} copiado`));
      top.append(l, btn);

      const box = document.createElement('div');
      box.className = 'mono';
      box.style.fontSize = '0.9rem';
      box.style.wordBreak = 'break-word';
      box.textContent = converted || '—';
      card.append(top, box);
      outEl.appendChild(card);
    }
  }

  inEl.addEventListener('input', render);
  render();
});
