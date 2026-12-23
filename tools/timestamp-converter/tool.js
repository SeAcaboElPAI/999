import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

createToolPage('timestamp-converter', (root) => {
  const nowSec = Math.floor(Date.now() / 1000);
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="stat-card" style="margin-bottom:16px">
      <div class="row row--between">
        <div>
          <div class="stat-card__label">Ahora (Unix en segundos)</div>
          <div id="ts-now" class="stat-card__value">${nowSec}</div>
        </div>
        <button id="ts-use-now" class="btn btn--sm" type="button">Usar ahora</button>
      </div>
    </div>
    <div class="grid-2">
      <div class="panel">
        <h2 class="panel__title">Unix → Fecha</h2>
        <div class="field">
          <label class="field__label" for="ts-in">Timestamp (segundos o ms)</label>
          <input id="ts-in" class="input mono" type="number" value="${nowSec}" />
        </div>
        <div id="ts-out-iso" class="output-box" style="margin-bottom:8px"></div>
        <div id="ts-out-local" class="output-box" style="margin-bottom:8px"></div>
        <button id="ts-copy-iso" class="btn btn--sm" type="button">Copiar ISO 8601</button>
      </div>
      <div class="panel">
        <h2 class="panel__title">Fecha → Unix</h2>
        <div class="field">
          <label class="field__label" for="dt-in">Fecha y hora local</label>
          <input id="dt-in" class="input mono" type="datetime-local" />
        </div>
        <div id="dt-out-sec" class="output-box" style="margin-bottom:8px"></div>
        <div id="dt-out-ms" class="output-box" style="margin-bottom:8px"></div>
        <button id="dt-copy-sec" class="btn btn--sm" type="button">Copiar segundos</button>
      </div>
    </div>
  `;
  root.appendChild(panel);

  const nowEl = panel.querySelector('#ts-now');
  const tsIn = panel.querySelector('#ts-in');
  const tsIso = panel.querySelector('#ts-out-iso');
  const tsLocal = panel.querySelector('#ts-out-local');
  const dtIn = panel.querySelector('#dt-in');
  const dtSec = panel.querySelector('#dt-out-sec');
  const dtMs = panel.querySelector('#dt-out-ms');

  function updateFromTs() {
    const raw = Number(tsIn.value);
    if (!Number.isFinite(raw)) {
      tsIso.textContent = 'Timestamp inválido';
      tsLocal.textContent = '—';
      return;
    }
    const ms = Math.abs(raw) > 1e12 ? raw : raw * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) {
      tsIso.textContent = 'Fecha fuera de rango';
      tsLocal.textContent = '—';
      return;
    }
    tsIso.textContent = d.toISOString();
    tsLocal.textContent = new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'full',
      timeStyle: 'long',
    }).format(d);
  }

  function setDtToNow() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    dtIn.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    updateFromDt();
  }

  function updateFromDt() {
    if (!dtIn.value) {
      dtSec.textContent = '—';
      dtMs.textContent = '—';
      return;
    }
    const d = new Date(dtIn.value);
    if (Number.isNaN(d.getTime())) {
      dtSec.textContent = 'Fecha inválida';
      dtMs.textContent = '—';
      return;
    }
    dtSec.textContent = String(Math.floor(d.getTime() / 1000));
    dtMs.textContent = `${d.getTime()} ms`;
  }

  setInterval(() => {
    nowEl.textContent = String(Math.floor(Date.now() / 1000));
  }, 1000);

  tsIn.addEventListener('input', updateFromTs);
  dtIn.addEventListener('input', updateFromDt);
  panel.querySelector('#ts-use-now').addEventListener('click', () => {
    tsIn.value = String(Math.floor(Date.now() / 1000));
    updateFromTs();
    setDtToNow();
  });
  panel.querySelector('#ts-copy-iso').addEventListener('click', () => copyToClipboard(tsIso.textContent, 'ISO copiado'));
  panel.querySelector('#dt-copy-sec').addEventListener('click', () => copyToClipboard(dtSec.textContent, 'Timestamp copiado'));

  updateFromTs();
  setDtToNow();
});
