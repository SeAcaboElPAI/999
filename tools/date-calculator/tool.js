import { createToolPage } from '../../assets/js/tool-shell.js';

function isoDate(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseLocal(str) {
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

createToolPage('date-calculator', (root) => {
  const today = new Date();
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());

  const wrap = document.createElement('div');
  wrap.className = 'grid-2';
  wrap.innerHTML = `
    <section class="panel">
      <h2 class="panel__title">Diferencia entre dos fechas</h2>
      <div class="field"><label class="field__label" for="dc-start">Fecha inicial</label><input id="dc-start" class="input mono" type="date" value="${isoDate(today)}" /></div>
      <div class="field"><label class="field__label" for="dc-end">Fecha final</label><input id="dc-end" class="input mono" type="date" value="${isoDate(nextMonth)}" /></div>
      <div class="grid-2">
        <div class="stat-card"><div class="stat-card__label">Días totales</div><div id="dc-days" class="stat-card__value">—</div></div>
        <div class="stat-card"><div class="stat-card__label">Semanas</div><div id="dc-weeks" class="stat-card__value">—</div></div>
      </div>
      <div id="dc-detail" class="field__hint" style="margin-top:10px"></div>
    </section>

    <section class="panel">
      <h2 class="panel__title">Sumar o restar días</h2>
      <div class="field"><label class="field__label" for="dc-base">Fecha base</label><input id="dc-base" class="input mono" type="date" value="${isoDate(today)}" /></div>
      <div class="field"><label class="field__label" for="dc-offset">Días (negativo para restar)</label><input id="dc-offset" class="input mono" type="number" step="1" value="30" /></div>
      <div class="stat-card">
        <div class="stat-card__label">Fecha resultante</div>
        <div id="dc-result" class="stat-card__value" style="font-size:1.15rem">—</div>
      </div>
    </section>
  `;
  root.appendChild(wrap);

  const startEl = wrap.querySelector('#dc-start');
  const endEl = wrap.querySelector('#dc-end');
  const daysEl = wrap.querySelector('#dc-days');
  const weeksEl = wrap.querySelector('#dc-weeks');
  const detailEl = wrap.querySelector('#dc-detail');
  const baseEl = wrap.querySelector('#dc-base');
  const offsetEl = wrap.querySelector('#dc-offset');
  const resultEl = wrap.querySelector('#dc-result');

  function updateDiff() {
    const a = parseLocal(startEl.value);
    const b = parseLocal(endEl.value);
    if (!a || !b) return;
    const msPerDay = 86400000;
    const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    const diffDays = Math.round((utcB - utcA) / msPerDay);
    const abs = Math.abs(diffDays);
    daysEl.textContent = String(diffDays);
    weeksEl.textContent = `${(abs / 7).toFixed(1)}`;
    const years = Math.floor(abs / 365);
    const months = Math.floor((abs % 365) / 30);
    const remDays = (abs % 365) % 30;
    detailEl.textContent = `Aproximadamente ${years} año(s), ${months} mes(es) y ${remDays} día(s).`;
  }

  function updateAdd() {
    const base = parseLocal(baseEl.value);
    const offset = Number.parseInt(offsetEl.value, 10) || 0;
    if (!base) return;
    const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
    resultEl.textContent = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full' }).format(next);
  }

  startEl.addEventListener('input', updateDiff);
  endEl.addEventListener('input', updateDiff);
  baseEl.addEventListener('input', updateAdd);
  offsetEl.addEventListener('input', updateAdd);
  updateDiff();
  updateAdd();
});
