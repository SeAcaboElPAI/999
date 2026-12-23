import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

createToolPage('url-encoder', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <button id="url-enc" class="btn btn--primary" type="button">Codificar</button>
      <button id="url-dec" class="btn" type="button">Decodificar</button>
    </div>
    <div class="grid-2">
      <div class="field">
        <label class="field__label" for="url-plain">URL / texto original <button id="copy-uplain" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="url-plain" class="textarea mono" style="min-height:110px">https://ejemplo.com/buscar?q=herramientas web&pagina=2&orden=recientes</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="url-encoded">Resultado codificado <button id="copy-uenc" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="url-encoded" class="textarea mono" style="min-height:110px"></textarea>
      </div>
    </div>
    <div id="url-status"></div>
    <div id="url-params-wrap" style="margin-top:16px"></div>
  `;
  root.appendChild(panel);

  const plainEl = panel.querySelector('#url-plain');
  const encEl = panel.querySelector('#url-encoded');
  const statusEl = panel.querySelector('#url-status');
  const paramsWrap = panel.querySelector('#url-params-wrap');

  function renderParams(raw) {
    paramsWrap.replaceChildren();
    try {
      const parsed = new URL(raw.trim());
      const entries = [...parsed.searchParams.entries()];
      if (entries.length === 0) return;

      const title = document.createElement('h2');
      title.className = 'panel__title';
      title.textContent = `Parámetros de consulta (${entries.length})`;
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      const table = document.createElement('table');
      table.className = 'data-table';
      const thead = document.createElement('thead');
      thead.innerHTML = '<tr><th>Clave</th><th>Valor</th></tr>';
      const tbody = document.createElement('tbody');
      for (const [k, v] of entries) {
        const tr = document.createElement('tr');
        const td1 = document.createElement('td');
        td1.className = 'mono';
        td1.textContent = k;
        const td2 = document.createElement('td');
        td2.className = 'mono';
        td2.textContent = v;
        tr.append(td1, td2);
        tbody.appendChild(tr);
      }
      table.append(thead, tbody);
      wrap.appendChild(table);
      paramsWrap.append(title, wrap);
    } catch {
      // not a full URL, skip query table
    }
  }

  function encode() {
    encEl.value = encodeURIComponent(plainEl.value);
    statusEl.className = 'status-msg status-msg--ok';
    statusEl.textContent = 'URL codificada con encodeURIComponent.';
    renderParams(plainEl.value);
  }

  function decode() {
    try {
      plainEl.value = decodeURIComponent(encEl.value);
      statusEl.className = 'status-msg status-msg--ok';
      statusEl.textContent = 'URL decodificada correctamente.';
      renderParams(plainEl.value);
    } catch {
      statusEl.className = 'status-msg status-msg--error';
      statusEl.textContent = 'Secuencia percent-encoded inválida.';
    }
  }

  panel.querySelector('#url-enc').addEventListener('click', encode);
  panel.querySelector('#url-dec').addEventListener('click', decode);
  panel.querySelector('#copy-uplain').addEventListener('click', () => copyToClipboard(plainEl.value, 'Texto copiado'));
  panel.querySelector('#copy-uenc').addEventListener('click', () => copyToClipboard(encEl.value, 'Codificado copiado'));
  encode();
});
