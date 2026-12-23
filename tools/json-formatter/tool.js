import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

createToolPage('json-formatter', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:12px">
      <button id="jf-format" class="btn btn--primary" type="button">Formatear</button>
      <button id="jf-minify" class="btn" type="button">Minificar</button>
      <button id="jf-validate" class="btn" type="button">Validar</button>
      <select id="jf-indent" class="select" style="width:130px">
        <option value="2" selected>2 espacios</option>
        <option value="4">4 espacios</option>
        <option value="tab">Tabulación</option>
      </select>
      <button id="jf-copy" class="btn" type="button" style="margin-left:auto">Copiar</button>
    </div>
    <div class="field">
      <label class="field__label" for="jf-input">JSON</label>
      <textarea id="jf-input" class="textarea mono" style="min-height:280px">{"proyecto":"77","herramientas":30,"categorias":["generadores","conversores"]}</textarea>
    </div>
    <div id="jf-status"></div>
  `;
  root.appendChild(panel);

  const inEl = panel.querySelector('#jf-input');
  const indentEl = panel.querySelector('#jf-indent');
  const statusEl = panel.querySelector('#jf-status');

  function parseInput() {
    try {
      return { data: JSON.parse(inEl.value), error: null };
    } catch (e) {
      return { data: null, error: e.message };
    }
  }

  function showStatus(ok, msg) {
    statusEl.className = `status-msg ${ok ? 'status-msg--ok' : 'status-msg--error'}`;
    statusEl.textContent = msg;
  }

  function format() {
    const { data, error } = parseInput();
    if (error) return showStatus(false, `JSON inválido: ${error}`);
    const indent = indentEl.value === 'tab' ? '\t' : Number(indentEl.value);
    inEl.value = JSON.stringify(data, null, indent);
    showStatus(true, 'JSON válido y formateado.');
  }

  function minify() {
    const { data, error } = parseInput();
    if (error) return showStatus(false, `JSON inválido: ${error}`);
    inEl.value = JSON.stringify(data);
    showStatus(true, 'JSON válido y minificado.');
  }

  function validate() {
    const { error } = parseInput();
    if (error) return showStatus(false, `JSON inválido: ${error}`);
    showStatus(true, 'JSON válido.');
  }

  panel.querySelector('#jf-format').addEventListener('click', format);
  panel.querySelector('#jf-minify').addEventListener('click', minify);
  panel.querySelector('#jf-validate').addEventListener('click', validate);
  panel.querySelector('#jf-copy').addEventListener('click', () => copyToClipboard(inEl.value, 'JSON copiado'));
  format();
});
