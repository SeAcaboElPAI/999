import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

function parseCsvLine(line, delimiter) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      result.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

function csvToJson(csv, delimiter) {
  const lines = csv.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const headers = parseCsvLine(lines[0], delimiter).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = parseCsvLine(line, delimiter);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h || `col_${idx + 1}`] = vals[idx] ?? '';
    });
    return obj;
  });
}

function jsonToCsv(jsonStr, delimiter) {
  const data = JSON.parse(jsonStr);
  if (!Array.isArray(data) || data.length === 0) throw new Error('El JSON debe ser un array de objetos no vacío.');
  const headers = [...new Set(data.flatMap((row) => (row && typeof row === 'object' ? Object.keys(row) : [])))];
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return s.includes('"') || s.includes('\n') || s.includes(delimiter) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.map(esc).join(delimiter), ...data.map((r) => headers.map((h) => esc(r?.[h])).join(delimiter))].join('\n');
}

createToolPage('csv-json-converter', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <label class="field__label" for="cj-delim" style="margin:0">Delimitador:</label>
      <select id="cj-delim" class="select" style="width:140px">
        <option value="," selected>Coma (,)</option>
        <option value=";">Punto y coma (;)</option>
        <option value="&#9;">Tabulación</option>
      </select>
      <button id="cj-to-json" class="btn btn--primary" type="button">CSV → JSON</button>
      <button id="cj-to-csv" class="btn" type="button">JSON → CSV</button>
    </div>
    <div class="grid-2">
      <div class="field">
        <label class="field__label" for="cj-csv">CSV <button id="copy-csv" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="cj-csv" class="textarea mono">nombre,ciudad,rol\nAna,Madrid,Diseño\nLuis,Valencia,Ingeniería</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="cj-json">JSON <button id="copy-json" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="cj-json" class="textarea mono"></textarea>
      </div>
    </div>
    <div id="cj-status"></div>
  `;
  root.appendChild(panel);

  const delimEl = panel.querySelector('#cj-delim');
  const csvEl = panel.querySelector('#cj-csv');
  const jsonEl = panel.querySelector('#cj-json');
  const statusEl = panel.querySelector('#cj-status');

  function showErr(msg) {
    statusEl.className = 'status-msg status-msg--error';
    statusEl.textContent = msg;
  }
  function showOk(msg) {
    statusEl.className = 'status-msg status-msg--ok';
    statusEl.textContent = msg;
  }

  function convertToJson() {
    try {
      const arr = csvToJson(csvEl.value, delimEl.value);
      jsonEl.value = JSON.stringify(arr, null, 2);
      showOk(`Convertidas ${arr.length} filas a JSON.`);
    } catch (e) {
      showErr(e.message);
    }
  }

  function convertToCsv() {
    try {
      csvEl.value = jsonToCsv(jsonEl.value, delimEl.value);
      showOk('Convertido JSON a CSV.');
    } catch (e) {
      showErr(e.message);
    }
  }

  panel.querySelector('#cj-to-json').addEventListener('click', convertToJson);
  panel.querySelector('#cj-to-csv').addEventListener('click', convertToCsv);
  panel.querySelector('#copy-csv').addEventListener('click', () => copyToClipboard(csvEl.value, 'CSV copiado'));
  panel.querySelector('#copy-json').addEventListener('click', () => copyToClipboard(jsonEl.value, 'JSON copiado'));
  convertToJson();
});
