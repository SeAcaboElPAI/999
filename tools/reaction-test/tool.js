import { createToolPage } from '../../assets/js/tool-shell.js';

const BEST_KEY = '77:reaction-best';

createToolPage('reaction-test', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <button id="rt-pad" class="reaction-pad" type="button">
      <span id="rt-title">Pulsa para empezar</span>
      <span id="rt-sub" class="reaction-pad__sub">Cuando el panel se ponga verde, haz clic lo más rápido posible.</span>
    </button>
    <div class="grid-3" style="margin-top:16px">
      <div class="stat-card"><div class="stat-card__label">Último tiempo</div><div id="rt-last" class="stat-card__value">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Promedio</div><div id="rt-avg" class="stat-card__value">—</div></div>
      <div class="stat-card"><div class="stat-card__label">Mejor marca</div><div id="rt-best" class="stat-card__value">—</div></div>
    </div>
  `;
  root.appendChild(panel);

  const pad = panel.querySelector('#rt-pad');
  const titleEl = panel.querySelector('#rt-title');
  const subEl = panel.querySelector('#rt-sub');
  const lastEl = panel.querySelector('#rt-last');
  const avgEl = panel.querySelector('#rt-avg');
  const bestEl = panel.querySelector('#rt-best');

  let state = 'idle'; // idle | waiting | go
  let waitTimer = null;
  let startTime = 0;
  const times = [];
  let best = null;
  try {
    const saved = Number(localStorage.getItem(BEST_KEY));
    if (Number.isFinite(saved) && saved > 0) best = saved;
  } catch {
    best = null;
  }

  function renderStats() {
    lastEl.textContent = times.length ? `${times[times.length - 1]} ms` : '—';
    avgEl.textContent = times.length ? `${Math.round(times.reduce((a, b) => a + b, 0) / times.length)} ms` : '—';
    bestEl.textContent = best !== null ? `${best} ms` : '—';
  }

  function startRound() {
    clearTimeout(waitTimer);
    state = 'waiting';
    pad.className = 'reaction-pad reaction-pad--waiting';
    titleEl.textContent = 'Espera al verde...';
    subEl.textContent = 'No pulses todavía.';
    const delay = 1400 + Math.floor(Math.random() * 2600);
    waitTimer = setTimeout(() => {
      state = 'go';
      startTime = performance.now();
      pad.className = 'reaction-pad reaction-pad--go';
      titleEl.textContent = '¡PULSA AHORA!';
      subEl.textContent = '';
    }, delay);
  }

  pad.addEventListener('click', () => {
    if (state === 'idle') {
      startRound();
    } else if (state === 'waiting') {
      clearTimeout(waitTimer);
      state = 'idle';
      pad.className = 'reaction-pad reaction-pad--early';
      titleEl.textContent = 'Demasiado pronto';
      subEl.textContent = 'Pulsa para volver a intentarlo.';
    } else if (state === 'go') {
      const elapsed = Math.max(1, Math.round(performance.now() - startTime));
      times.push(elapsed);
      if (best === null || elapsed < best) {
        best = elapsed;
        try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
      }
      state = 'idle';
      pad.className = 'reaction-pad';
      titleEl.textContent = `${elapsed} ms`;
      subEl.textContent = 'Pulsa para otro intento.';
      renderStats();
    }
  });

  renderStats();
});
