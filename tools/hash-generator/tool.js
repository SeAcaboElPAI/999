import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

async function digest(algo, text) {
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest(algo, bytes);
  return [...new Uint8Array(hashBuffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

createToolPage('hash-generator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="field">
      <label class="field__label" for="hash-input">Texto de entrada</label>
      <textarea id="hash-input" class="textarea" style="min-height:110px" placeholder="Escribe o pega cualquier texto...">Hola mundo</textarea>
    </div>
    <label class="checkbox-label" style="margin-bottom:14px">
      <input id="hash-upper" type="checkbox" /> Mostrar en mayúsculas
    </label>
    <div id="hash-results"></div>
  `;
  root.appendChild(panel);

  const inputEl = panel.querySelector('#hash-input');
  const upperEl = panel.querySelector('#hash-upper');
  const resultsEl = panel.querySelector('#hash-results');

  async function update() {
    const text = inputEl.value;
    const upper = upperEl.checked;
    const rows = await Promise.all(
      ALGOS.map(async (algo) => {
        let hex = await digest(algo, text);
        if (upper) hex = hex.toUpperCase();
        return { algo, hex };
      })
    );

    resultsEl.replaceChildren();
    for (const { algo, hex } of rows) {
      const field = document.createElement('div');
      field.className = 'field';
      const label = document.createElement('div');
      label.className = 'field__label';
      const name = document.createElement('span');
      name.textContent = algo;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--sm';
      btn.textContent = 'Copiar';
      btn.addEventListener('click', () => copyToClipboard(hex, `${algo} copiado`));
      label.append(name, btn);

      const box = document.createElement('div');
      box.className = 'output-box';
      box.textContent = hex;
      field.append(label, box);
      resultsEl.appendChild(field);
    }
  }

  inputEl.addEventListener('input', update);
  upperEl.addEventListener('change', update);
  update();
});
