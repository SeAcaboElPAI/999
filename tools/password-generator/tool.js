import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

const CHARSETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
};

function randomInt(max) {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value;
  do {
    crypto.getRandomValues(arr);
    value = arr[0];
  } while (value >= limit);
  return value % max;
}

createToolPage('password-generator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="field">
      <label class="field__label" for="pw-output">Contraseña generada</label>
      <div class="row">
        <input id="pw-output" class="input mono" type="text" readonly style="flex:1 1 260px;font-size:1.1rem" />
        <button id="pw-copy" class="btn btn--primary" type="button">Copiar</button>
        <button id="pw-regen" class="btn" type="button">Regenerar</button>
      </div>
    </div>
    <div class="field">
      <div class="field__label">
        <span>Fuerza estimada</span>
        <span id="pw-strength-label" class="field__hint">—</span>
      </div>
      <div class="meter"><div id="pw-meter" class="meter__fill"></div></div>
    </div>
    <div class="field">
      <label class="field__label" for="pw-len">Longitud <span id="pw-len-val" class="mono">18</span></label>
      <input id="pw-len" type="range" min="6" max="64" value="18" />
    </div>
    <div class="row" style="gap:18px;margin-top:8px">
      <label class="checkbox-label"><input id="opt-lower" type="checkbox" checked /> Minúsculas (a-z)</label>
      <label class="checkbox-label"><input id="opt-upper" type="checkbox" checked /> Mayúsculas (A-Z)</label>
      <label class="checkbox-label"><input id="opt-digits" type="checkbox" checked /> Números (0-9)</label>
      <label class="checkbox-label"><input id="opt-symbols" type="checkbox" checked /> Símbolos (!@#...)</label>
      <label class="checkbox-label"><input id="opt-ambig" type="checkbox" /> Evitar ambiguos (0O1lI)</label>
    </div>
    <div id="pw-error"></div>
  `;
  root.appendChild(panel);

  const outEl = panel.querySelector('#pw-output');
  const lenEl = panel.querySelector('#pw-len');
  const lenVal = panel.querySelector('#pw-len-val');
  const meterEl = panel.querySelector('#pw-meter');
  const strengthLabel = panel.querySelector('#pw-strength-label');
  const errEl = panel.querySelector('#pw-error');

  const opts = {
    lower: panel.querySelector('#opt-lower'),
    upper: panel.querySelector('#opt-upper'),
    digits: panel.querySelector('#opt-digits'),
    symbols: panel.querySelector('#opt-symbols'),
    ambig: panel.querySelector('#opt-ambig'),
  };

  function generate() {
    errEl.replaceChildren();
    const activeSets = [];
    for (const key of ['lower', 'upper', 'digits', 'symbols']) {
      if (!opts[key].checked) continue;
      let chars = CHARSETS[key];
      if (opts.ambig.checked) chars = chars.replace(/[0O1lI]/g, '');
      if (chars.length) activeSets.push(chars);
    }

    if (activeSets.length === 0) {
      outEl.value = '';
      strengthLabel.textContent = '—';
      meterEl.style.width = '0%';
      const msg = document.createElement('div');
      msg.className = 'status-msg status-msg--error';
      msg.textContent = 'Selecciona al menos un tipo de carácter.';
      errEl.appendChild(msg);
      return;
    }

    const len = Number(lenEl.value);
    lenVal.textContent = String(len);
    const pool = activeSets.join('');
    const result = [];
    for (const set of activeSets) {
      if (result.length < len) result.push(set[randomInt(set.length)]);
    }
    while (result.length < len) {
      result.push(pool[randomInt(pool.length)]);
    }
    // Fisher-Yates shuffle
    for (let i = result.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    outEl.value = result.join('');

    const entropy = Math.round(len * Math.log2(pool.length));
    const pct = Math.min(100, Math.round((entropy / 128) * 100));
    meterEl.style.width = `${pct}%`;
    if (entropy < 45) {
      meterEl.style.background = '#dc2626';
      strengthLabel.textContent = `Débil (~${entropy} bits)`;
    } else if (entropy < 70) {
      meterEl.style.background = '#d97706';
      strengthLabel.textContent = `Aceptable (~${entropy} bits)`;
    } else if (entropy < 100) {
      meterEl.style.background = '#2563eb';
      strengthLabel.textContent = `Fuerte (~${entropy} bits)`;
    } else {
      meterEl.style.background = '#059669';
      strengthLabel.textContent = `Muy fuerte (~${entropy} bits)`;
    }
  }

  lenEl.addEventListener('input', generate);
  Object.values(opts).forEach((el) => el.addEventListener('change', generate));
  panel.querySelector('#pw-regen').addEventListener('click', generate);
  panel.querySelector('#pw-copy').addEventListener('click', () => {
    if (outEl.value) copyToClipboard(outEl.value, 'Contraseña copiada');
  });

  generate();
});
