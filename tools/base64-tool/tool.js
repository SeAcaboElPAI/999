import { createToolPage, copyToClipboard } from '../../assets/js/tool-shell.js';

function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function decodeBase64(b64) {
  const bin = atob(b64.trim());
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

createToolPage('base64-tool', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <button id="b64-enc" class="btn btn--primary" type="button">Codificar → Base64</button>
      <button id="b64-dec" class="btn" type="button">Decodificar ← Base64</button>
    </div>
    <div class="grid-2">
      <div class="field">
        <label class="field__label" for="b64-plain">Texto UTF-8 <button id="copy-plain" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="b64-plain" class="textarea">¡Hola desde 77! 🚀</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="b64-encoded">Base64 <button id="copy-enc" class="btn btn--sm" type="button">Copiar</button></label>
        <textarea id="b64-encoded" class="textarea mono"></textarea>
      </div>
    </div>
    <div id="b64-status"></div>
  `;
  root.appendChild(panel);

  const plainEl = panel.querySelector('#b64-plain');
  const encEl = panel.querySelector('#b64-encoded');
  const statusEl = panel.querySelector('#b64-status');

  function encode() {
    try {
      encEl.value = encodeBase64(plainEl.value);
      statusEl.className = 'status-msg status-msg--ok';
      statusEl.textContent = 'Codificado correctamente.';
    } catch (e) {
      statusEl.className = 'status-msg status-msg--error';
      statusEl.textContent = `Error al codificar: ${e.message}`;
    }
  }

  function decode() {
    try {
      plainEl.value = decodeBase64(encEl.value);
      statusEl.className = 'status-msg status-msg--ok';
      statusEl.textContent = 'Decodificado correctamente.';
    } catch {
      statusEl.className = 'status-msg status-msg--error';
      statusEl.textContent = 'Cadena Base64 inválida o no UTF-8.';
    }
  }

  panel.querySelector('#b64-enc').addEventListener('click', encode);
  panel.querySelector('#b64-dec').addEventListener('click', decode);
  panel.querySelector('#copy-plain').addEventListener('click', () => copyToClipboard(plainEl.value, 'Texto copiado'));
  panel.querySelector('#copy-enc').addEventListener('click', () => copyToClipboard(encEl.value, 'Base64 copiado'));
  encode();
});
