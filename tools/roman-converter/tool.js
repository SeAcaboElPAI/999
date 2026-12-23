import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

const PAIRS = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
  [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

const STRICT_ROMAN = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

function toRoman(num) {
  if (!Number.isInteger(num) || num < 1 || num > 3999) return null;
  let n = num;
  let out = '';
  for (const [val, sym] of PAIRS) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function fromRoman(str) {
  const s = str.trim().toUpperCase();
  if (!s || !STRICT_ROMAN.test(s)) return null;
  const map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = map[s[i]];
    const next = map[s[i + 1]] ?? 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}

createToolPage('roman-converter', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="grid-2">
      <div class="field">
        <label class="field__label" for="rom-dec">Decimal (1 – 3999) <button id="copy-dec" class="btn btn--sm" type="button">Copiar</button></label>
        <input id="rom-dec" class="input mono" type="number" min="1" max="3999" value="77" />
      </div>
      <div class="field">
        <label class="field__label" for="rom-str">Romano <button id="copy-rom" class="btn btn--sm" type="button">Copiar</button></label>
        <input id="rom-str" class="input mono" type="text" value="LXXVII" />
      </div>
    </div>
    <div id="rom-err"></div>
  `;
  root.appendChild(panel);

  const decEl = panel.querySelector('#rom-dec');
  const romEl = panel.querySelector('#rom-str');
  const errEl = panel.querySelector('#rom-err');

  decEl.addEventListener('input', () => {
    const n = Number(decEl.value);
    const r = toRoman(n);
    if (!r) {
      errEl.className = 'status-msg status-msg--error';
      errEl.textContent = 'Introduce un número entero entre 1 y 3999.';
      romEl.value = '';
      return;
    }
    errEl.className = '';
    errEl.textContent = '';
    romEl.value = r;
  });

  romEl.addEventListener('input', () => {
    const n = fromRoman(romEl.value);
    if (n === null) {
      errEl.className = 'status-msg status-msg--error';
      errEl.textContent = 'Número romano no válido (usa notación estándar I–MMMCMXCIX).';
      decEl.value = '';
      return;
    }
    errEl.className = '';
    errEl.textContent = '';
    decEl.value = String(n);
  });

  panel.querySelector('#copy-dec').addEventListener('click', () => copyToClipboard(decEl.value, 'Número copiado'));
  panel.querySelector('#copy-rom').addEventListener('click', () => copyToClipboard(romEl.value, 'Romano copiado'));
});
