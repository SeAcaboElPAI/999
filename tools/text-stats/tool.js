import { createToolPage } from '../../assets/js/tool-shell.js';

createToolPage('text-stats', (root) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="field">
      <label class="field__label" for="ts-text">Texto a analizar</label>
      <textarea id="ts-text" class="textarea" style="min-height:190px" placeholder="Escribe o pega tu texto aquí...">La simplicidad es la máxima sofisticación. Esta herramienta analiza tu texto en tiempo real directamente en tu navegador.</textarea>
    </div>
    <div class="grid-4" id="ts-stats"></div>
  `;
  root.appendChild(panel);

  const textEl = panel.querySelector('#ts-text');
  const statsEl = panel.querySelector('#ts-stats');

  function update() {
    const t = textEl.value;
    const chars = t.length;
    const charsNoSpace = t.replace(/\s+/g, '').length;
    const words = t.trim() ? t.trim().split(/\s+/).length : 0;
    const sentences = t.trim() ? t.split(/[.!?…]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = t.trim() ? t.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
    const lines = t ? t.split('\n').length : 0;
    const readMin = words === 0 ? '0 s' : words < 200 ? `${Math.max(1, Math.round((words / 200) * 60))} s` : `${Math.ceil(words / 200)} min`;
    const speakMin = words === 0 ? '0 s' : words < 130 ? `${Math.max(1, Math.round((words / 130) * 60))} s` : `${Math.ceil(words / 130)} min`;

    const metrics = [
      ['Palabras', words],
      ['Caracteres', chars],
      ['Sin espacios', charsNoSpace],
      ['Frases', sentences],
      ['Párrafos', paragraphs],
      ['Líneas', lines],
      ['Lectura (~200 ppm)', readMin],
      ['Voz alta (~130 ppm)', speakMin],
    ];

    statsEl.replaceChildren();
    for (const [label, val] of metrics) {
      const card = document.createElement('div');
      card.className = 'stat-card';
      const l = document.createElement('div');
      l.className = 'stat-card__label';
      l.textContent = label;
      const v = document.createElement('div');
      v.className = 'stat-card__value';
      v.textContent = String(val);
      card.append(l, v);
      statsEl.appendChild(card);
    }
  }

  textEl.addEventListener('input', update);
  update();
});
