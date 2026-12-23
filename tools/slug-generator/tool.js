import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

function slugify(input, sep = '-', lower = true) {
  let s = String(input ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s_-]+/gu, ' ')
    .trim()
    .replace(/[\s_-]+/g, sep);
  if (lower) s = s.toLowerCase();
  return s;
}

createToolPage('slug-generator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="field">
      <label class="field__label" for="slug-in">Título o frase</label>
      <input id="slug-in" class="input" type="text" value="¡Cómo crear páginas rápidas en español!" />
    </div>
    <div class="row" style="margin-bottom:14px">
      <label class="field__label" for="slug-sep" style="margin:0">Separador:</label>
      <select id="slug-sep" class="select" style="width:130px">
        <option value="-" selected>Guion (-)</option>
        <option value="_">Guion bajo (_)</option>
      </select>
      <label class="checkbox-label"><input id="slug-lower" type="checkbox" checked /> Minúsculas</label>
    </div>
    <div class="field">
      <div class="field__label">
        <span>Slug resultante</span>
        <button id="slug-copy" class="btn btn--sm btn--primary" type="button">Copiar</button>
      </div>
      <div id="slug-out" class="output-box"></div>
    </div>
  `;
  root.appendChild(panel);

  const inEl = panel.querySelector('#slug-in');
  const sepEl = panel.querySelector('#slug-sep');
  const lowerEl = panel.querySelector('#slug-lower');
  const outEl = panel.querySelector('#slug-out');

  function update() {
    outEl.textContent = slugify(inEl.value, sepEl.value, lowerEl.checked);
  }

  inEl.addEventListener('input', update);
  sepEl.addEventListener('change', update);
  lowerEl.addEventListener('change', update);
  panel.querySelector('#slug-copy').addEventListener('click', () => copyToClipboard(outEl.textContent, 'Slug copiado'));
  update();
});
