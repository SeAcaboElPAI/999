import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

const WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
  'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum', 'curabitur', 'pretium', 'tincidunt', 'lacus',
  'nullam', 'faucibus', 'ornare', 'suspendisse', 'potenti', 'vivamus', 'arcu', 'felis', 'bibendum',
];

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function makeSentence(wordCount = 12, startClassic = false) {
  const list = startClassic
    ? ['Lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit']
    : [];
  while (list.length < wordCount) {
    list.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
  }
  const text = list.join(' ');
  return `${cap(text)}.`;
}

createToolPage('lorem-generator', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <div class="field" style="margin:0;width:120px">
        <label class="field__label" for="lorem-count">Cantidad</label>
        <input id="lorem-count" class="input mono" type="number" min="1" max="50" value="3" />
      </div>
      <div class="field" style="margin:0;width:160px">
        <label class="field__label" for="lorem-mode">Unidad</label>
        <select id="lorem-mode" class="select">
          <option value="paragraphs" selected>Párrafos</option>
          <option value="sentences">Frases</option>
          <option value="words">Palabras</option>
        </select>
      </div>
      <label class="checkbox-label" style="margin-top:20px"><input id="lorem-start" type="checkbox" checked /> Empezar con "Lorem ipsum"</label>
      <div class="row" style="margin-top:20px;margin-left:auto">
        <button id="lorem-gen" class="btn btn--primary" type="button">Generar</button>
        <button id="lorem-copy" class="btn" type="button">Copiar</button>
      </div>
    </div>
    <textarea id="lorem-out" class="textarea" readonly style="min-height:240px"></textarea>
  `;
  root.appendChild(panel);

  const countEl = panel.querySelector('#lorem-count');
  const modeEl = panel.querySelector('#lorem-mode');
  const startEl = panel.querySelector('#lorem-start');
  const outEl = panel.querySelector('#lorem-out');

  function generate() {
    const n = Math.min(50, Math.max(1, Number.parseInt(countEl.value, 10) || 1));
    countEl.value = String(n);
    const mode = modeEl.value;
    const classic = startEl.checked;
    let text = '';

    if (mode === 'words') {
      const list = [];
      if (classic) list.push('Lorem', 'ipsum');
      while (list.length < n) {
        list.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
      }
      text = list.slice(0, n).join(' ');
    } else if (mode === 'sentences') {
      text = Array.from({ length: n }, (_, i) => makeSentence(8 + Math.floor(Math.random() * 10), classic && i === 0)).join(' ');
    } else {
      text = Array.from({ length: n }, (_, i) => {
        const sCount = 3 + Math.floor(Math.random() * 3);
        return Array.from({ length: sCount }, (_, j) => makeSentence(9 + Math.floor(Math.random() * 8), classic && i === 0 && j === 0)).join(' ');
      }).join('\n\n');
    }
    outEl.value = text;
  }

  panel.querySelector('#lorem-gen').addEventListener('click', generate);
  panel.querySelector('#lorem-copy').addEventListener('click', () => copyToClipboard(outEl.value, 'Texto copiado'));
  modeEl.addEventListener('change', generate);
  startEl.addEventListener('change', generate);
  generate();
});
