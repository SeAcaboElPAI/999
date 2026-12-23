import { createToolPage } from '../../assets/js/tool-shell.js';

function classifyBmi(bmi) {
  if (bmi < 18.5) return ['Bajo peso', '#2563eb'];
  if (bmi < 25) return ['Peso normal', '#059669'];
  if (bmi < 30) return ['Sobrepeso', '#d97706'];
  if (bmi < 35) return ['Obesidad grado I', '#ea580c'];
  if (bmi < 40) return ['Obesidad grado II', '#dc2626'];
  return ['Obesidad grado III', '#991b1b'];
}

createToolPage('bmi-calculator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="grid-2" style="margin-bottom:14px">
      <div class="field"><label class="field__label" for="bmi-weight">Peso (kg)</label><input id="bmi-weight" class="input mono" type="number" min="1" max="400" step="0.1" value="70" /></div>
      <div class="field"><label class="field__label" for="bmi-height">Altura (cm)</label><input id="bmi-height" class="input mono" type="number" min="50" max="260" step="1" value="175" /></div>
    </div>
    <div class="grid-3" style="margin-bottom:14px">
      <div class="stat-card"><div class="stat-card__label">IMC</div><div id="bmi-val" class="stat-card__value">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Clasificación OMS</div><div id="bmi-cat" class="stat-card__value" style="font-size:1.1rem">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Rango saludable</div><div id="bmi-range" class="stat-card__value" style="font-size:1.1rem">—</div></div>
    </div>
    <div class="meter"><div id="bmi-meter" class="meter__fill"></div></div>
    <p class="field__hint" style="margin-top:10px">Nota: el IMC es una referencia orientativa general y no sustituye una evaluación médica.</p>
  `;
  root.appendChild(panel);

  const wEl = panel.querySelector('#bmi-weight');
  const hEl = panel.querySelector('#bmi-height');
  const valEl = panel.querySelector('#bmi-val');
  const catEl = panel.querySelector('#bmi-cat');
  const rangeEl = panel.querySelector('#bmi-range');
  const meterEl = panel.querySelector('#bmi-meter');

  function update() {
    const w = Number(wEl.value);
    const hCm = Number(hEl.value);
    if (!(w > 0 && hCm > 0)) {
      valEl.textContent = '—';
      catEl.textContent = '—';
      rangeEl.textContent = '—';
      meterEl.style.width = '0%';
      return;
    }
    const hM = hCm / 100;
    const bmi = w / (hM * hM);
    const [label, color] = classifyBmi(bmi);
    const minW = 18.5 * hM * hM;
    const maxW = 24.9 * hM * hM;
    valEl.textContent = bmi.toFixed(1);
    catEl.textContent = label;
    catEl.style.color = color;
    rangeEl.textContent = `${minW.toFixed(1)} – ${maxW.toFixed(1)} kg`;
    meterEl.style.width = `${Math.min(100, Math.max(4, ((bmi - 12) / 33) * 100))}%`;
    meterEl.style.background = color;
  }

  wEl.addEventListener('input', update);
  hEl.addEventListener('input', update);
  update();
});
