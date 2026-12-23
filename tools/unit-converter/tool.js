import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

const GROUPS = {
  longitud: {
    label: 'Longitud',
    units: { m: ['Metros (m)', 1], km: ['Kilómetros (km)', 1000], cm: ['Centímetros (cm)', 0.01], mm: ['Milímetros (mm)', 0.001], mi: ['Millas (mi)', 1609.344], yd: ['Yardas (yd)', 0.9144], ft: ['Pies (ft)', 0.3048], in: ['Pulgadas (in)', 0.0254] },
  },
  masa: {
    label: 'Masa',
    units: { kg: ['Kilogramos (kg)', 1], g: ['Gramos (g)', 0.001], mg: ['Miligramos (mg)', 1e-6], t: ['Toneladas (t)', 1000], lb: ['Libras (lb)', 0.45359237], oz: ['Onzas (oz)', 0.028349523125] },
  },
  temperatura: {
    label: 'Temperatura',
    units: { c: ['Celsius (°C)', 0], f: ['Fahrenheit (°F)', 0], k: ['Kelvin (K)', 0] },
  },
  area: {
    label: 'Área',
    units: { m2: ['Metros² (m²)', 1], km2: ['Kilómetros² (km²)', 1e6], ha: ['Hectáreas (ha)', 10000], ft2: ['Pies² (ft²)', 0.09290304], ac: ['Acres (ac)', 4046.8564224] },
  },
  velocidad: {
    label: 'Velocidad',
    units: { 'm/s': ['m/s', 1], 'km/h': ['km/h', 1 / 3.6], mph: ['mph', 0.44704], kn: ['Nudos', 0.514444] },
  },
  datos: {
    label: 'Datos (binario 1024)',
    units: { B: ['Bytes (B)', 1], KB: ['KiB', 1024], MB: ['MiB', 1024 ** 2], GB: ['GiB', 1024 ** 3], TB: ['TiB', 1024 ** 4] },
  },
};

function convertTemp(value, from, to) {
  let c = value;
  if (from === 'f') c = ((value - 32) * 5) / 9;
  if (from === 'k') c = value - 273.15;
  if (to === 'c') return c;
  if (to === 'f') return (c * 9) / 5 + 32;
  return c + 273.15;
}

function fmt(n) {
  if (!Number.isFinite(n)) return '—';
  return Number(n.toPrecision(10)).toString();
}

createToolPage('unit-converter', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="field">
      <label class="field__label" for="u-group">Magnitud</label>
      <select id="u-group" class="select"></select>
    </div>
    <div class="grid-3" style="align-items:end">
      <div class="field">
        <label class="field__label" for="u-val">Valor</label>
        <input id="u-val" class="input mono" type="number" step="any" value="1" />
      </div>
      <div class="field">
        <label class="field__label" for="u-from">De</label>
        <select id="u-from" class="select"></select>
      </div>
      <div class="field">
        <label class="field__label" for="u-to">A</label>
        <select id="u-to" class="select"></select>
      </div>
    </div>
    <div class="row" style="margin:8px 0 14px">
      <button id="u-swap" class="btn btn--sm" type="button">⇄ Invertir</button>
      <button id="u-copy" class="btn btn--sm" type="button">Copiar resultado</button>
    </div>
    <div class="stat-card">
      <div class="stat-card__label">Resultado</div>
      <div id="u-result" class="stat-card__value">—</div>
    </div>
  `;
  root.appendChild(panel);

  const groupEl = panel.querySelector('#u-group');
  const valEl = panel.querySelector('#u-val');
  const fromEl = panel.querySelector('#u-from');
  const toEl = panel.querySelector('#u-to');
  const resEl = panel.querySelector('#u-result');

  for (const [id, g] of Object.entries(GROUPS)) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = g.label;
    groupEl.appendChild(opt);
  }

  function populateUnits() {
    const units = GROUPS[groupEl.value].units;
    fromEl.replaceChildren();
    toEl.replaceChildren();
    const keys = Object.keys(units);
    for (const k of keys) {
      const o1 = new Option(units[k][0], k);
      const o2 = new Option(units[k][0], k);
      fromEl.add(o1);
      toEl.add(o2);
    }
    if (keys.length > 1) toEl.value = keys[1];
    calc();
  }

  function calc() {
    const v = Number(valEl.value);
    if (!Number.isFinite(v)) {
      resEl.textContent = '—';
      return;
    }
    const gKey = groupEl.value;
    const from = fromEl.value;
    const to = toEl.value;
    const out = gKey === 'temperatura'
      ? convertTemp(v, from, to)
      : (v * GROUPS[gKey].units[from][1]) / GROUPS[gKey].units[to][1];
    resEl.textContent = `${fmt(out)} ${to}`;
  }

  groupEl.addEventListener('change', populateUnits);
  valEl.addEventListener('input', calc);
  fromEl.addEventListener('change', calc);
  toEl.addEventListener('change', calc);
  panel.querySelector('#u-swap').addEventListener('click', () => {
    [fromEl.value, toEl.value] = [toEl.value, fromEl.value];
    calc();
  });
  panel.querySelector('#u-copy').addEventListener('click', () => copyToClipboard(resEl.textContent, 'Resultado copiado'));

  populateUnits();
});
