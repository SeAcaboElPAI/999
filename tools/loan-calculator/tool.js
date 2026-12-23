import { createToolPage } from '../../assets/js/tool-shell.js';

const money = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);

createToolPage('loan-calculator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="grid-3" style="margin-bottom:14px">
      <div class="field"><label class="field__label" for="ln-amount">Capital (€)</label><input id="ln-amount" class="input mono" type="number" min="1" step="100" value="15000" /></div>
      <div class="field"><label class="field__label" for="ln-rate">Interés anual (%)</label><input id="ln-rate" class="input mono" type="number" min="0" max="100" step="0.1" value="6.5" /></div>
      <div class="field"><label class="field__label" for="ln-months">Plazo (meses)</label><input id="ln-months" class="input mono" type="number" min="1" max="600" step="1" value="48" /></div>
    </div>
    <div class="grid-3" style="margin-bottom:16px">
      <div class="stat-card"><div class="stat-card__label">Cuota mensual</div><div id="ln-monthly" class="stat-card__value">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Total intereses</div><div id="ln-interest" class="stat-card__value">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Total a pagar</div><div id="ln-total" class="stat-card__value">—</div></div>
    </div>
    <h2 class="panel__title">Tabla de amortización (primeros 24 meses)</h2>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Mes</th><th>Cuota</th><th>Interés</th><th>Capital</th><th>Saldo pendiente</th></tr></thead>
        <tbody id="ln-body"></tbody>
      </table>
    </div>
  `;
  root.appendChild(panel);

  const amountEl = panel.querySelector('#ln-amount');
  const rateEl = panel.querySelector('#ln-rate');
  const monthsEl = panel.querySelector('#ln-months');
  const monthlyEl = panel.querySelector('#ln-monthly');
  const interestEl = panel.querySelector('#ln-interest');
  const totalEl = panel.querySelector('#ln-total');
  const bodyEl = panel.querySelector('#ln-body');

  function update() {
    const P = Number(amountEl.value);
    const annual = Number(rateEl.value);
    const n = Math.max(1, Math.min(600, Number.parseInt(monthsEl.value, 10) || 1));
    if (!(P > 0) || annual < 0) return;

    const r = annual / 100 / 12;
    const payment = r === 0 ? P / n : (P * (r * (1 + r) ** n)) / ((1 + r) ** n - 1);
    const total = payment * n;
    const totalInterest = total - P;

    monthlyEl.textContent = money(payment);
    interestEl.textContent = money(totalInterest);
    totalEl.textContent = money(total);

    bodyEl.replaceChildren();
    let balance = P;
    const limit = Math.min(n, 24);
    for (let m = 1; m <= limit; m++) {
      const interest = balance * r;
      const principal = Math.min(balance, payment - interest);
      balance = Math.max(0, balance - principal);

      const tr = document.createElement('tr');
      for (const txt of [String(m), money(payment), money(interest), money(principal), money(balance)]) {
        const td = document.createElement('td');
        td.className = 'mono';
        td.textContent = txt;
        tr.appendChild(td);
      }
      bodyEl.appendChild(tr);
    }
  }

  amountEl.addEventListener('input', update);
  rateEl.addEventListener('input', update);
  monthsEl.addEventListener('input', update);
  update();
});
