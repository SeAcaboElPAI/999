import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

function uuidv4() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

createToolPage('uuid-generator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <div class="field" style="margin:0;width:120px">
        <label class="field__label" for="uuid-count">Cantidad</label>
        <input id="uuid-count" class="input mono" type="number" min="1" max="100" value="5" />
      </div>
      <label class="checkbox-label" style="margin-top:20px"><input id="uuid-upper" type="checkbox" /> Mayúsculas</label>
      <label class="checkbox-label" style="margin-top:20px"><input id="uuid-hyphens" type="checkbox" checked /> Con guiones</label>
      <div class="row" style="margin-top:20px;margin-left:auto">
        <button id="uuid-gen" class="btn btn--primary" type="button">Generar</button>
        <button id="uuid-copy" class="btn" type="button">Copiar todos</button>
      </div>
    </div>
    <div id="uuid-list" class="output-box" style="min-height:180px"></div>
  `;
  root.appendChild(panel);

  const countEl = panel.querySelector('#uuid-count');
  const upperEl = panel.querySelector('#uuid-upper');
  const hyphensEl = panel.querySelector('#uuid-hyphens');
  const listEl = panel.querySelector('#uuid-list');

  function render() {
    const n = Math.min(100, Math.max(1, Number.parseInt(countEl.value, 10) || 1));
    countEl.value = String(n);
    const items = Array.from({ length: n }, () => {
      let id = uuidv4();
      if (!hyphensEl.checked) id = id.replace(/-/g, '');
      if (upperEl.checked) id = id.toUpperCase();
      return id;
    });
    listEl.textContent = items.join('\n');
  }

  panel.querySelector('#uuid-gen').addEventListener('click', render);
  panel.querySelector('#uuid-copy').addEventListener('click', () => {
    if (listEl.textContent) copyToClipboard(listEl.textContent, 'UUIDs copiados');
  });
  upperEl.addEventListener('change', render);
  hyphensEl.addEventListener('change', render);
  render();
});
