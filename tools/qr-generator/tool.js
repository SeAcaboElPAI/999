import { createToolPage, showToast } from '../../assets/js/tool-shell.js';

createToolPage('qr-generator', (root) => {
  const layout = document.createElement('div');
  layout.className = 'grid-2';

  const formPanel = document.createElement('section');
  formPanel.className = 'panel';

  formPanel.innerHTML = `
    <h2 class="panel__title">Configuración</h2>
    <div class="field">
      <label class="field__label" for="qr-text">Texto o URL</label>
      <textarea id="qr-text" class="textarea mono" style="min-height:110px" placeholder="https://ejemplo.com">https://ejemplo.com</textarea>
    </div>
    <div class="grid-2">
      <div class="field">
        <label class="field__label" for="qr-size">Tamaño <span id="qr-size-val" class="field__hint">320 px</span></label>
        <input id="qr-size" type="range" min="160" max="640" step="20" value="320" />
      </div>
      <div class="field">
        <label class="field__label" for="qr-ecc">Corrección de errores</label>
        <select id="qr-ecc" class="select">
          <option value="L">Baja (L · 7%)</option>
          <option value="M" selected>Media (M · 15%)</option>
          <option value="Q">Alta (Q · 25%)</option>
          <option value="H">Máxima (H · 30%)</option>
        </select>
      </div>
    </div>
    <div class="grid-2">
      <div class="field">
        <label class="field__label" for="qr-dark">Color del código</label>
        <input id="qr-dark" class="input" type="color" value="#0f172a" style="height:40px;padding:4px" />
      </div>
      <div class="field">
        <label class="field__label" for="qr-light">Color de fondo</label>
        <input id="qr-light" class="input" type="color" value="#ffffff" style="height:40px;padding:4px" />
      </div>
    </div>
    <div class="row" style="margin-top:12px">
      <button id="qr-generate" class="btn btn--primary" type="button">Generar QR</button>
      <a id="qr-download" class="btn" download="qr-77.png" href="#">Descargar PNG</a>
    </div>
    <div id="qr-status"></div>
  `;

  const previewPanel = document.createElement('section');
  previewPanel.className = 'panel';
  previewPanel.innerHTML = `
    <h2 class="panel__title">Vista previa</h2>
    <div class="qr-frame" id="qr-frame"></div>
  `;

  layout.append(formPanel, previewPanel);
  root.appendChild(layout);

  const textEl = formPanel.querySelector('#qr-text');
  const sizeEl = formPanel.querySelector('#qr-size');
  const sizeVal = formPanel.querySelector('#qr-size-val');
  const eccEl = formPanel.querySelector('#qr-ecc');
  const darkEl = formPanel.querySelector('#qr-dark');
  const lightEl = formPanel.querySelector('#qr-light');
  const genBtn = formPanel.querySelector('#qr-generate');
  const dlLink = formPanel.querySelector('#qr-download');
  const statusEl = formPanel.querySelector('#qr-status');
  const frameEl = previewPanel.querySelector('#qr-frame');

  function buildParams(download = false) {
    const params = new URLSearchParams({
      text: textEl.value.trim(),
      size: sizeEl.value,
      ecc: eccEl.value,
      dark: darkEl.value,
      light: lightEl.value,
    });
    if (download) params.set('download', '1');
    return params.toString();
  }

  function renderQR() {
    const text = textEl.value.trim();
    statusEl.replaceChildren();
    sizeVal.textContent = `${sizeEl.value} px`;
    if (!text) {
      frameEl.textContent = 'Escribe un texto o URL para generar el código QR.';
      dlLink.setAttribute('aria-disabled', 'true');
      dlLink.href = '#';
      return;
    }
    const url = `/api/qr?${buildParams(false)}`;
    const dlUrl = `/api/qr?${buildParams(true)}`;
    const img = document.createElement('img');
    img.alt = 'Código QR generado';
    img.src = url;
    img.addEventListener('error', () => {
      frameEl.textContent = 'No se pudo generar el QR.';
      const err = document.createElement('div');
      err.className = 'status-msg status-msg--error';
      err.textContent = 'Error generando la imagen QR.';
      statusEl.replaceChildren(err);
    });
    frameEl.replaceChildren(img);
    dlLink.removeAttribute('aria-disabled');
    dlLink.href = dlUrl;
  }

  let debounce = null;
  const schedule = () => {
    sizeVal.textContent = `${sizeEl.value} px`;
    clearTimeout(debounce);
    debounce = setTimeout(renderQR, 200);
  };

  textEl.addEventListener('input', schedule);
  sizeEl.addEventListener('input', schedule);
  eccEl.addEventListener('change', renderQR);
  darkEl.addEventListener('input', schedule);
  lightEl.addEventListener('input', schedule);
  genBtn.addEventListener('click', () => {
    renderQR();
    showToast('QR actualizado');
  });
  dlLink.addEventListener('click', (e) => {
    if (!textEl.value.trim()) e.preventDefault();
  });

  renderQR();
});
