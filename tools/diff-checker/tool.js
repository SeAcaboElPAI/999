import { createToolPage } from '../../assets/js/tool-shell.js';

function diffLines(aText, bText) {
  const a = aText.split('\n');
  const b = bText.split('\n');
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push({ type: 'same', aNum: i + 1, bNum: j + 1, text: a[i] });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'del', aNum: i + 1, bNum: '', text: a[i] });
      i++;
    } else {
      out.push({ type: 'add', aNum: '', bNum: j + 1, text: b[j] });
      j++;
    }
  }
  while (i < m) {
    out.push({ type: 'del', aNum: i + 1, bNum: '', text: a[i] });
    i++;
  }
  while (j < n) {
    out.push({ type: 'add', aNum: '', bNum: j + 1, text: b[j] });
    j++;
  }
  return out;
}

createToolPage('diff-checker', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="grid-2" style="margin-bottom:14px">
      <div class="field" style="margin:0">
        <label class="field__label" for="diff-a">Texto original</label>
        <textarea id="diff-a" class="textarea mono">línea uno\nlínea dos\nlínea tres\nlínea cuatro</textarea>
      </div>
      <div class="field" style="margin:0">
        <label class="field__label" for="diff-b">Texto modificado</label>
        <textarea id="diff-b" class="textarea mono">línea uno\nlínea dos actualizada\nlínea tres\nlínea cinco</textarea>
      </div>
    </div>
    <div class="row row--between" style="margin-bottom:10px">
      <span id="diff-summary" class="field__hint"></span>
      <button id="diff-swap" class="btn btn--sm" type="button">⇄ Intercambiar</button>
    </div>
    <div id="diff-out" class="diff-view"></div>
  `;
  root.appendChild(panel);

  const aEl = panel.querySelector('#diff-a');
  const bEl = panel.querySelector('#diff-b');
  const outEl = panel.querySelector('#diff-out');
  const summaryEl = panel.querySelector('#diff-summary');

  function render() {
    const rows = diffLines(aEl.value, bEl.value);
    const added = rows.filter((r) => r.type === 'add').length;
    const deleted = rows.filter((r) => r.type === 'del').length;
    summaryEl.textContent = `+${added} añadidas · -${deleted} eliminadas`;

    outEl.replaceChildren();
    for (const r of rows) {
      const line = document.createElement('div');
      line.className = `diff-line diff-line--${r.type}`;
      const n1 = document.createElement('span');
      n1.className = 'diff-line__num';
      n1.textContent = String(r.aNum);
      const n2 = document.createElement('span');
      n2.className = 'diff-line__num';
      n2.textContent = String(r.bNum);
      const sign = document.createElement('span');
      sign.textContent = r.type === 'add' ? '+' : r.type === 'del' ? '−' : ' ';
      const txt = document.createElement('span');
      txt.textContent = r.text;
      line.append(n1, n2, sign, txt);
      outEl.appendChild(line);
    }
  }

  aEl.addEventListener('input', render);
  bEl.addEventListener('input', render);
  panel.querySelector('#diff-swap').addEventListener('click', () => {
    [aEl.value, bEl.value] = [bEl.value, aEl.value];
    render();
  });
  render();
});
