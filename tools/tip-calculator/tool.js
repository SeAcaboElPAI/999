import { createToolPage } from '../../assets/js/tool-shell.js';

const money = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);

createToolPage('tip-calculator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="grid-3" style="margin-bottom:14px">
      <div class="field"><label class="field__label" for="tp-bill">Cuenta (€)</label><input id="tp-bill" class="input mono" type="number" min="0" step="0.5" value="64.50" /></div>
      <div class="field"><label class="field__label" for="tp-pct">Propina (%)</label><input id="tp-pct" class="input mono" type="number" min="0" max="100" step="1" value="10" /></div>
      <div class="field"><label class="field__label" for="tp-people">Personas</label><input id="tp-people" class="input mono" type="number" min="1" max="100" step="1" value="4" /></div>
    </div>
    <div class="row" style="margin-bottom:16px">
      <button class="btn btn--sm tp-preset" data-pct="5" type="button">5%</button>
      <button class="btn btn--sm tp-preset" data-pct="10" type="button">10%</button>
      <button class="btn btn--sm tp-preset" data-pct="15" type="button">15%</button>
      <button class="btn btn--sm tp-preset" data-pct="20" type="button">20%</button>
    </div>
    <div class="grid-3">
      <div class="stat-card"><div class="stat-card__label">Propina total</div><div id="tp-tip" class="stat-card__value">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Total con propina</div><div id="tp-total" class="stat-card__value">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Por persona</div><div id="tp-each" class="stat-card__value">—</div></div>
    </div>
  `;
  root.appendChild(panel);

  const billEl = panel.querySelector('#tp-bill');
  const pctEl = panel.querySelector('#tp-pct');
  const peopleEl = panel.querySelector('#tp-people');
  const tipEl = panel.querySelector('#tp-tip');
  const totalEl = panel.querySelector('#tp-total');
  const eachEl = panel.querySelector('#tp-each');

  function update() {
    const bill = Math.max(0, Number(billEl.value) || 0);
    const pct = Math.max(0, Number(pctEl.value) || 0);
    const people = Math.max(1, Number.parseInt(peopleEl.value, 10) || 1);
    const tip = bill * (pct / 100);
    const total = bill + tip;
    tipEl.textContent = money(tip);
    totalEl.textContent = money(total);
    eachEl.textContent = money(total / people);
  }

  billEl.addEventListener('input', update);
  pctEl.addEventListener('input', update);
  peopleEl.addEventListener('input', update);
  panel.querySelectorAll('.tp-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      pctEl.value = btn.dataset.pct;
      update();
    });
  });
  update();
});
