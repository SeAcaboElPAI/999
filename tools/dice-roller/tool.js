import { createToolPage } from '../../assets/js/tool-shell.js';

createToolPage('dice-roller', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:16px">
      <div class="field" style="margin:0;width:130px">
        <label class="field__label" for="dr-count">Dados</label>
        <input id="dr-count" class="input mono" type="number" min="1" max="12" value="2" />
      </div>
      <div class="field" style="margin:0;width:150px">
        <label class="field__label" for="dr-sides">Caras</label>
        <select id="dr-sides" class="select mono">
          <option value="4">d4</option>
          <option value="6" selected>d6</option>
          <option value="8">d8</option>
          <option value="10">d10</option>
          <option value="12">d12</option>
          <option value="20">d20</option>
          <option value="100">d100</option>
        </select>
      </div>
      <button id="dr-roll" class="btn btn--primary" type="button" style="margin-top:22px">🎲 Lanzar</button>
    </div>
    <div id="dr-stage" class="dice-stage"></div>
    <div class="stat-card" style="margin-top:14px"><div class="stat-card__label">Suma total</div><div id="dr-sum" class="stat-card__value">—</div></div>
    <div style="margin-top:16px">
      <h2 class="panel__title">Historial reciente</h2>
      <div id="dr-history" class="output-box" style="min-height:80px">Sin tiradas todavía.</div>
    </div>
  `;
  root.appendChild(panel);

  const countEl = panel.querySelector('#dr-count');
  const sidesEl = panel.querySelector('#dr-sides');
  const stageEl = panel.querySelector('#dr-stage');
  const sumEl = panel.querySelector('#dr-sum');
  const histEl = panel.querySelector('#dr-history');
  const history = [];

  function roll() {
    const count = Math.min(12, Math.max(1, Number.parseInt(countEl.value, 10) || 1));
    const sides = Number.parseInt(sidesEl.value, 10) || 6;
    countEl.value = String(count);

    const results = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides));
    const total = results.reduce((a, b) => a + b, 0);

    stageEl.replaceChildren();
    for (const val of results) {
      const die = document.createElement('div');
      die.className = 'die is-rolling';
      die.textContent = String(val);
      stageEl.appendChild(die);
    }
    sumEl.textContent = String(total);

    history.unshift(`${count}d${sides} → [${results.join(', ')}] = ${total}`);
    if (history.length > 10) history.pop();
    histEl.textContent = history.join('\n');
  }

  panel.querySelector('#dr-roll').addEventListener('click', roll);
  roll();
});
