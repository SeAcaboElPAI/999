import { createToolPage, showToast } from '../../assets/js/tool-shell.js';

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // audio blocked
  }
}

createToolPage('pomodoro-timer', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="justify-content:center;gap:8px;margin-bottom:8px">
      <button id="pm-focus" class="chip is-active" type="button">Enfoque (25 min)</button>
      <button id="pm-short" class="chip" type="button">Descanso corto (5 min)</button>
      <button id="pm-long" class="chip" type="button">Descanso largo (15 min)</button>
    </div>
    <div id="pm-display" class="timer-display">25:00</div>
    <div class="meter" style="margin-bottom:18px"><div id="pm-progress" class="meter__fill"></div></div>
    <div class="row" style="justify-content:center">
      <button id="pm-start" class="btn btn--primary" type="button">Iniciar</button>
      <button id="pm-reset" class="btn" type="button">Reiniciar</button>
    </div>
    <p id="pm-cycles" class="field__hint" style="text-align:center;margin-top:16px">Ciclos completados hoy: 0</p>
  `;
  root.appendChild(panel);

  const display = panel.querySelector('#pm-display');
  const progress = panel.querySelector('#pm-progress');
  const startBtn = panel.querySelector('#pm-start');
  const cyclesEl = panel.querySelector('#pm-cycles');
  const modeBtns = {
    focus: panel.querySelector('#pm-focus'),
    short: panel.querySelector('#pm-short'),
    long: panel.querySelector('#pm-long'),
  };

  const DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  let mode = 'focus';
  let remaining = DURATIONS.focus;
  let timerId = null;
  let cycles = 0;

  function render() {
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    display.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const total = DURATIONS[mode];
    progress.style.width = `${((total - remaining) / total) * 100}%`;
    startBtn.textContent = timerId ? 'Pausar' : 'Iniciar';
    cyclesEl.textContent = `Ciclos completados en esta sesión: ${cycles}`;
  }

  function stop() {
    clearInterval(timerId);
    timerId = null;
    render();
  }

  function setMode(next) {
    stop();
    mode = next;
    remaining = DURATIONS[next];
    Object.entries(modeBtns).forEach(([k, b]) => b.classList.toggle('is-active', k === next));
    render();
  }

  startBtn.addEventListener('click', () => {
    if (timerId) return stop();
    timerId = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (remaining === 0) {
        stop();
        playBeep();
        if (mode === 'focus') {
          cycles += 1;
          showToast('¡Sesión completada! Hora de descansar.');
        } else {
          showToast('Descanso terminado. ¡A enfocar!');
        }
        render();
        return;
      }
      render();
    }, 1000);
    render();
  });

  panel.querySelector('#pm-reset').addEventListener('click', () => {
    stop();
    remaining = DURATIONS[mode];
    render();
  });
  Object.entries(modeBtns).forEach(([k, b]) => b.addEventListener('click', () => setMode(k)));
  render();
});
