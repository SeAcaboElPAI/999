import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

const BASES = [
  { id: 'bin', label: 'Binario (base 2)', base: 2, re: /^[01]+$/ },
  { id: 'oct', label: 'Octal (base 8)', base: 8, re: /^[0-7]+$/ },
  { id: 'dec', label: 'Decimal (base 10)', base: 10, re: /^[0-9]+$/ },
  { id: 'hex', label: 'Hexadecimal (base 16)', base: 16, re: /^[0-9a-fA-F]+$/ },
];

function parseBigIntBase(raw, base) {
  const clean = raw.trim().replace(/\s+/g, '');
  if (!clean) return null;
  const neg = clean.startsWith('-');
  const body = neg ? clean.slice(1) : clean;
  if (!body) return null;
  const spec = BASES.find((b) => b.base === base);
  if (!spec.re.test(body)) throw new Error(`Dígito inválido para base ${base}`);
  let val = 0n;
  const b = BigInt(base);
  for (const ch of body.toLowerCase()) {
    val = val * b + BigInt(Number.parseInt(ch, base));
  }
  return neg ? -val : val;
}

createToolPage('base-converter', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `<div class="grid-2" id="base-fields"></div><div id="base-err"></div>`;
  root.appendChild(panel);

  const fieldsEl = panel.querySelector('#base-fields');
  const errEl = panel.querySelector('#base-err');
  const inputs = new Map();

  for (const spec of BASES) {
    const f = document.createElement('div');
    f.className = 'field';
    const label = document.createElement('label');
    label.className = 'field__label';
    label.htmlFor = `base-${spec.id}`;
    const span = document.createElement('span');
    span.textContent = spec.label;
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn--sm';
    copyBtn.textContent = 'Copiar';
    label.append(span, copyBtn);

    const input = document.createElement('input');
    input.id = `base-${spec.id}`;
    input.className = 'input mono';
    input.type = 'text';
    input.autocomplete = 'off';
    copyBtn.addEventListener('click', () => copyToClipboard(input.value, `${spec.label} copiado`));

    input.addEventListener('input', () => {
      errEl.replaceChildren();
      try {
        const val = parseBigIntBase(input.value, spec.base);
        for (const other of BASES) {
          if (other.id === spec.id) continue;
          const el = inputs.get(other.id);
          if (val === null) {
            el.value = '';
          } else {
            const out = val.toString(other.base);
            el.value = other.base === 16 ? out.toUpperCase() : out;
          }
        }
      } catch (e) {
        const m = document.createElement('div');
        m.className = 'status-msg status-msg--error';
        m.textContent = e.message;
        errEl.appendChild(m);
      }
    });

    inputs.set(spec.id, input);
    f.append(label, input);
    fieldsEl.appendChild(f);
  }

  const decInput = inputs.get('dec');
  decInput.value = '77';
  decInput.dispatchEvent(new Event('input'));
});
