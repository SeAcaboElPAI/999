import { createToolPage } from '../../assets/js/tool-shell.js';

const fmt = (n) => (Number.isFinite(n) ? new Intl.NumberFormat('es-ES', { maximumFractionDigits: 4 }).format(n) : '—');

createToolPage('percentage-calculator', (root) => {
  const wrap = document.createElement('div');
  wrap.className = 'grid-2';
  wrap.innerHTML = `
    <section class="panel">
      <h2 class="panel__title">¿Cuánto es el X% de Y?</h2>
      <div class="grid-2">
        <div class="field"><label class="field__label" for="p1-x">Porcentaje (%)</label><input id="p1-x" class="input mono" type="number" step="any" value="15" /></div>
        <div class="field"><label class="field__label" for="p1-y">Cantidad</label><input id="p1-y" class="input mono" type="number" step="any" value="240" /></div>
      </div>
      <div class="stat-card"><div class="stat-card__label">Resultado</div><div id="p1-res" class="stat-card__value">—</div></div>
    </section>

    <section class="panel">
      <h2 class="panel__title">¿Qué porcentaje es X de Y?</h2>
      <div class="grid-2">
        <div class="field"><label class="field__label" for="p2-x">Parte (X)</label><input id="p2-x" class="input mono" type="number" step="any" value="45" /></div>
        <div class="field"><label class="field__label" for="p2-y">Total (Y)</label><input id="p2-y" class="input mono" type="number" step="any" value="180" /></div>
      </div>
      <div class="stat-card"><div class="stat-card__label">Porcentaje</div><div id="p2-res" class="stat-card__value">—</div></div>
    </section>

    <section class="panel">
      <h2 class="panel__title">Variación porcentual (de X a Y)</h2>
      <div class="grid-2">
        <div class="field"><label class="field__label" for="p3-x">Valor inicial</label><input id="p3-x" class="input mono" type="number" step="any" value="100" /></div>
        <div class="field"><label class="field__label" for="p3-y">Valor final</label><input id="p3-y" class="input mono" type="number" step="any" value="125" /></div>
      </div>
      <div class="stat-card"><div class="stat-card__label">Cambio</div><div id="p3-res" class="stat-card__value">—</div></div>
    </section>

    <section class="panel">
      <h2 class="panel__title">Aumento o descuento</h2>
      <div class="grid-2">
        <div class="field"><label class="field__label" for="p4-base">Precio / valor base</label><input id="p4-base" class="input mono" type="number" step="any" value="80" /></div>
        <div class="field"><label class="field__label" for="p4-pct">Porcentaje (%)</label><input id="p4-pct" class="input mono" type="number" step="any" value="20" /></div>
      </div>
      <div class="grid-2">
        <div class="stat-card"><div class="stat-card__label">Con aumento (+)</div><div id="p4-add" class="stat-card__value">—</div></div>
        <div class="stat-card"><div class="stat-card__label">Con descuento (−)</div><div id="p4-sub" class="stat-card__value">—</div></div>
      </div>
    </section>
  `;
  root.appendChild(wrap);

  function update() {
    const p1x = Number(wrap.querySelector('#p1-x').value);
    const p1y = Number(wrap.querySelector('#p1-y').value);
    wrap.querySelector('#p1-res').textContent = fmt((p1x / 100) * p1y);

    const p2x = Number(wrap.querySelector('#p2-x').value);
    const p2y = Number(wrap.querySelector('#p2-y').value);
    wrap.querySelector('#p2-res').textContent = p2y !== 0 ? `${fmt((p2x / p2y) * 100)}%` : '—';

    const p3x = Number(wrap.querySelector('#p3-x').value);
    const p3y = Number(wrap.querySelector('#p3-y').value);
    if (p3x !== 0) {
      const diff = ((p3y - p3x) / Math.abs(p3x)) * 100;
      wrap.querySelector('#p3-res').textContent = `${diff > 0 ? '+' : ''}${fmt(diff)}%`;
    } else {
      wrap.querySelector('#p3-res').textContent = '—';
    }

    const base = Number(wrap.querySelector('#p4-base').value);
    const pct = Number(wrap.querySelector('#p4-pct').value);
    wrap.querySelector('#p4-add').textContent = fmt(base * (1 + pct / 100));
    wrap.querySelector('#p4-sub').textContent = fmt(base * (1 - pct / 100));
  }

  wrap.querySelectorAll('input').forEach((el) => el.addEventListener('input', update));
  update();
});
