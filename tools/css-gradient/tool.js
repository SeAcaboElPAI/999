import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

createToolPage('css-gradient', (root) => {
  const layout = document.createElement('div');
  layout.className = 'grid-2';
  layout.innerHTML = `
    <section class="panel">
      <div class="grid-2">
        <div class="field"><label class="field__label" for="cg-type">Tipo</label><select id="cg-type" class="select"><option value="linear" selected>Lineal</option><option value="radial">Radial</option></select></div>
        <div class="field" id="cg-angle-wrap"><label class="field__label" for="cg-angle">Ángulo <span id="cg-angle-val" class="mono">135°</span></label><input id="cg-angle" type="range" min="0" max="360" value="135" /></div>
      </div>
      <div class="grid-2">
        <div class="field"><label class="field__label" for="cg-c1">Color 1</label><input id="cg-c1" class="input" type="color" value="#2563eb" style="height:42px;padding:4px" /></div>
        <div class="field"><label class="field__label" for="cg-c2">Color 2</label><input id="cg-c2" class="input" type="color" value="#7c3aed" style="height:42px;padding:4px" /></div>
      </div>
      <div class="grid-2">
        <div class="field"><label class="field__label" for="cg-s1">Posición 1 <span id="cg-s1-val" class="mono">0%</span></label><input id="cg-s1" type="range" min="0" max="100" value="0" /></div>
        <div class="field"><label class="field__label" for="cg-s2">Posición 2 <span id="cg-s2-val" class="mono">100%</span></label><input id="cg-s2" type="range" min="0" max="100" value="100" /></div>
      </div>
      <div class="field">
        <div class="field__label"><span>Código CSS</span><button id="cg-copy" class="btn btn--sm btn--primary" type="button">Copiar CSS</button></div>
        <div id="cg-css" class="output-box"></div>
      </div>
    </section>
    <section class="panel">
      <h2 class="panel__title">Vista previa</h2>
      <div id="cg-preview" class="preview-stage" style="min-height:260px"></div>
    </section>
  `;
  root.appendChild(layout);

  const typeEl = layout.querySelector('#cg-type');
  const angleWrap = layout.querySelector('#cg-angle-wrap');
  const angleEl = layout.querySelector('#cg-angle');
  const angleVal = layout.querySelector('#cg-angle-val');
  const c1El = layout.querySelector('#cg-c1');
  const c2El = layout.querySelector('#cg-c2');
  const s1El = layout.querySelector('#cg-s1');
  const s2El = layout.querySelector('#cg-s2');
  const s1Val = layout.querySelector('#cg-s1-val');
  const s2Val = layout.querySelector('#cg-s2-val');
  const cssEl = layout.querySelector('#cg-css');
  const prevEl = layout.querySelector('#cg-preview');

  function update() {
    const isLinear = typeEl.value === 'linear';
    angleWrap.style.opacity = isLinear ? '1' : '0.4';
    angleEl.disabled = !isLinear;
    angleVal.textContent = `${angleEl.value}°`;
    s1Val.textContent = `${s1El.value}%`;
    s2Val.textContent = `${s2El.value}%`;
    const grad = isLinear
      ? `linear-gradient(${angleEl.value}deg, ${c1El.value} ${s1El.value}%, ${c2El.value} ${s2El.value}%)`
      : `radial-gradient(circle, ${c1El.value} ${s1El.value}%, ${c2El.value} ${s2El.value}%)`;
    prevEl.style.background = grad;
    cssEl.textContent = `background: ${grad};`;
  }

  [typeEl, angleEl, c1El, c2El, s1El, s2El].forEach((el) => el.addEventListener('input', update));
  layout.querySelector('#cg-copy').addEventListener('click', () => copyToClipboard(cssEl.textContent, 'CSS copiado'));
  update();
});
