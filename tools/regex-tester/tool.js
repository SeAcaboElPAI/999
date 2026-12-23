import { createToolPage } from '../../assets/js/tool-shell.js';

createToolPage('regex-tester', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="grid-2" style="margin-bottom:12px">
      <div class="field"><label class="field__label" for="rx-pattern">Patrón</label><input id="rx-pattern" class="input mono" type="text" value="(\\w+)@([\\w.-]+)" /></div>
      <div class="field"><label class="field__label" for="rx-flags">Flags</label><input id="rx-flags" class="input mono" type="text" value="gi" /></div>
    </div>
    <div class="field">
      <label class="field__label" for="rx-text">Texto de prueba</label>
      <textarea id="rx-text" class="textarea mono" style="min-height:110px">Contactos: ana@ejemplo.com, soporte@77tools.es y ventas@correo.org.</textarea>
    </div>
    <div id="rx-status"></div>
    <div class="field" style="margin-top:12px">
      <span class="field__label">Coincidencias resaltadas</span>
      <div id="rx-preview" class="regex-preview"></div>
    </div>
    <div id="rx-groups" style="margin-top:14px"></div>
  `;
  root.appendChild(panel);

  const patEl = panel.querySelector('#rx-pattern');
  const flagsEl = panel.querySelector('#rx-flags');
  const textEl = panel.querySelector('#rx-text');
  const statusEl = panel.querySelector('#rx-status');
  const previewEl = panel.querySelector('#rx-preview');
  const groupsEl = panel.querySelector('#rx-groups');

  function update() {
    groupsEl.replaceChildren();
    const pattern = patEl.value;
    const text = textEl.value;
    const flags = flagsEl.value.replace(/[^dgimsuvy]/g, '');

    if (!pattern) {
      statusEl.className = '';
      statusEl.textContent = '';
      previewEl.textContent = text;
      return;
    }

    let regex;
    try {
      regex = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`);
    } catch (e) {
      statusEl.className = 'status-msg status-msg--error';
      statusEl.textContent = `Expresión inválida: ${e.message}`;
      previewEl.textContent = text;
      return;
    }

    const matches = [];
    previewEl.replaceChildren();
    let last = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > last) previewEl.append(document.createTextNode(text.slice(last, m.index)));
      const mark = document.createElement('mark');
      mark.textContent = m[0] || '';
      previewEl.appendChild(mark);
      matches.push(m);
      last = m.index + m[0].length;
      if (m[0].length === 0) regex.lastIndex++;
      if (!flags.includes('g') || matches.length >= 200) break;
    }
    if (last < text.length) previewEl.append(document.createTextNode(text.slice(last)));

    statusEl.className = 'status-msg status-msg--ok';
    statusEl.textContent = `${matches.length} coincidencia(s) encontrada(s).`;

    if (matches.length > 0) {
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      const table = document.createElement('table');
      table.className = 'data-table';
      table.innerHTML = '<thead><tr><th>#</th><th>Índice</th><th>Texto</th><th>Grupos</th></tr></thead>';
      const tbody = document.createElement('tbody');
      matches.forEach((item, i) => {
        const tr = document.createElement('tr');
        const cells = [
          String(i + 1),
          String(item.index),
          item[0],
          item.slice(1).map((g, idx) => `$${idx + 1}: ${g ?? ''}`).join(' · ') || '—',
        ];
        cells.forEach((c) => {
          const td = document.createElement('td');
          td.className = 'mono';
          td.textContent = c;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      groupsEl.appendChild(wrap);
    }
  }

  patEl.addEventListener('input', update);
  flagsEl.addEventListener('input', update);
  textEl.addEventListener('input', update);
  update();
});
