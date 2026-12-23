import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

function hexToRgb(hex) {
  let c = hex.replace('#', '').trim();
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(c)) return null;
  const n = Number.parseInt(c, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return {
    r: Math.round(hue2rgb(h + 1 / 3) * 255),
    g: Math.round(hue2rgb(h) * 255),
    b: Math.round(hue2rgb(h - 1 / 3) * 255),
  };
}

createToolPage('color-converter', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="grid-2" style="align-items:center;margin-bottom:16px">
      <div id="col-swatch" class="color-swatch"></div>
      <div class="field" style="margin:0">
        <label class="field__label" for="col-picker">Selector visual</label>
        <input id="col-picker" class="input" type="color" value="#2563eb" style="height:56px;padding:4px" />
      </div>
    </div>
    <div class="grid-3">
      <div class="field">
        <label class="field__label" for="col-hex">HEX <button id="copy-hex" class="btn btn--sm" type="button">Copiar</button></label>
        <input id="col-hex" class="input mono" type="text" value="#2563EB" />
      </div>
      <div class="field">
        <label class="field__label" for="col-rgb">RGB <button id="copy-rgb" class="btn btn--sm" type="button">Copiar</button></label>
        <input id="col-rgb" class="input mono" type="text" value="rgb(37, 99, 235)" />
      </div>
      <div class="field">
        <label class="field__label" for="col-hsl">HSL <button id="copy-hsl" class="btn btn--sm" type="button">Copiar</button></label>
        <input id="col-hsl" class="input mono" type="text" value="hsl(221, 83%, 53%)" />
      </div>
    </div>
    <div id="col-err"></div>
  `;
  root.appendChild(panel);

  const swatch = panel.querySelector('#col-swatch');
  const picker = panel.querySelector('#col-picker');
  const hexEl = panel.querySelector('#col-hex');
  const rgbEl = panel.querySelector('#col-rgb');
  const hslEl = panel.querySelector('#col-hsl');
  const errEl = panel.querySelector('#col-err');

  function updateFromRgb(r, g, b, skip) {
    errEl.replaceChildren();
    const hex = rgbToHex(r, g, b);
    const hsl = rgbToHsl(r, g, b);
    swatch.style.background = hex;
    picker.value = hex.toLowerCase();
    if (skip !== 'hex') hexEl.value = hex;
    if (skip !== 'rgb') rgbEl.value = `rgb(${r}, ${g}, ${b})`;
    if (skip !== 'hsl') hslEl.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  }

  picker.addEventListener('input', () => {
    const rgb = hexToRgb(picker.value);
    if (rgb) updateFromRgb(rgb.r, rgb.g, rgb.b, null);
  });

  hexEl.addEventListener('input', () => {
    const rgb = hexToRgb(hexEl.value);
    if (!rgb) {
      errEl.textContent = 'HEX inválido (usa #RRGGBB o #RGB).';
      errEl.className = 'status-msg status-msg--error';
      return;
    }
    errEl.className = '';
    updateFromRgb(rgb.r, rgb.g, rgb.b, 'hex');
  });

  rgbEl.addEventListener('input', () => {
    const m = rgbEl.value.match(/^\s*rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)\s*$/i);
    if (!m || [m[1], m[2], m[3]].some((n) => Number(n) > 255)) {
      errEl.textContent = 'RGB inválido (ej. rgb(37, 99, 235)).';
      errEl.className = 'status-msg status-msg--error';
      return;
    }
    errEl.className = '';
    updateFromRgb(Number(m[1]), Number(m[2]), Number(m[3]), 'rgb');
  });

  hslEl.addEventListener('input', () => {
    const m = hslEl.value.match(/^\s*hsl\(\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*\)\s*$/i);
    if (!m) {
      errEl.textContent = 'HSL inválido (ej. hsl(221, 83%, 53%)).';
      errEl.className = 'status-msg status-msg--error';
      return;
    }
    errEl.className = '';
    const rgb = hslToRgb(Number(m[1]), Number(m[2]), Number(m[3]));
    updateFromRgb(rgb.r, rgb.g, rgb.b, 'hsl');
  });

  panel.querySelector('#copy-hex').addEventListener('click', () => copyToClipboard(hexEl.value, 'HEX copiado'));
  panel.querySelector('#copy-rgb').addEventListener('click', () => copyToClipboard(rgbEl.value, 'RGB copiado'));
  panel.querySelector('#copy-hsl').addEventListener('click', () => copyToClipboard(hslEl.value, 'HSL copiado'));

  updateFromRgb(37, 99, 235, null);
});
