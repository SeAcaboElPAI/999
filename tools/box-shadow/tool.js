import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

function hexAlpha(hex, opacity) {
  const c = hex.replace('#', '');
  const n = Number.parseInt(c, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

createToolPage('box-shadow', (root) => {
  const layout = document.createElement('div');
  layout.className = 'grid-2';
  layout.innerHTML = `
    <section class="panel">
      <div class="field"><label class="field__label" for="bs-x">Desplazamiento X <span id="bs-x-v" class="mono">0px</span></label><input id="bs-x" type="range" min="-50" max="50" value="0" /></div>
      <div class="field"><label class="field__label" for="bs-y">Desplazamiento Y <span id="bs-y-v" class="mono">14px</span></label><input id="bs-y" type="range" min="-50" max="50" value="14" /></div>
      <div class="field"><label class="field__label" for="bs-blur">Desenfoque (blur) <span id="bs-blur-v" class="mono">32px</span></label><input id="bs-blur" type="range" min="0" max="100" value="32" /></div>
      <div class="field"><label class="field__label" for="bs-spread">Expansión (spread) <span id="bs-spread-v" class="mono">-6px</span></label><input id="bs-spread" type="range" min="-40" max="40" value="-6" /></div>
      <div class="grid-2">
        <div class="field"><label class="field__label" for="bs-op">Opacidad <span id="bs-op-v" class="mono">0.22</span></label><input id="bs-op" type="range" min="0" max="1" step="0.01" value="0.22" /></div>
        <div class="field"><label class="field__label" for="bs-col">Color</label><input id="bs-col" class="input" type="color" value="#0f172a" style="height:38px;padding:4px" /></div>
      </div>
      <label class="checkbox-label" style="margin-bottom:14px"><input id="bs-inset" type="checkbox" /> Sombra interior (inset)</label>
      <div class="field">
        <div class="field__label"><span>Código CSS</span><button id="bs-copy" class="btn btn--sm btn--primary" type="button">Copiar CSS</button></div>
        <div id="bs-css" class="output-box"></div>
      </div>
    </section>
    <section class="panel">
      <h2 class="panel__title">Vista previa</h2>
      <div class="preview-stage" style="min-height:300px;background:var(--bg)">
        <div id="bs-box" class="shadow-box"></div>
      </div>
    </section>
  `;
  root.appendChild(layout);

  const ids = ['x', 'y', 'blur', 'spread', 'op', 'col', 'inset'];
  const el = Object.fromEntries(ids.map((k) => [k, layout.querySelector(`#bs-${k}`)]));
  const cssEl = layout.querySelector('#bs-css');
  const boxEl = layout.querySelector('#bs-box');

  function update() {
    layout.querySelector('#bs-x-v').textContent = `${el.x.value}px`;
    layout.querySelector('#bs-y-v').textContent = `${el.y.value}px`;
    layout.querySelector('#bs-blur-v').textContent = `${el.blur.value}px`;
    layout.querySelector('#bs-spread-v').textContent = `${el.spread.value}px`;
    layout.querySelector('#bs-op-v').textContent = el.op.value;
    const rgba = hexAlpha(el.col.value, el.op.value);
    const val = `${el.inset.checked ? 'inset ' : ''}${el.x.value}px ${el.y.value}px ${el.blur.value}px ${el.spread.value}px ${rgba}`;
    boxEl.style.boxShadow = val;
    cssEl.textContent = `box-shadow: ${val};`;
  }

  Object.values(el).forEach((input) => input.addEventListener('input', update));
  layout.querySelector('#bs-copy').addEventListener('click', () => copyToClipboard(cssEl.textContent, 'CSS copiado'));
  update();
});
