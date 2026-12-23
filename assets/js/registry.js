/**
 * 77 — Registro central de herramientas
 * ------------------------------------
 * Única fuente de verdad del catálogo. Lo consumen:
 *   - index.html + app.js  → grid, buscador, filtros por categoría y favoritos
 *   - tool-shell.js        → cabecera y metadatos de cada página de herramienta
 *
 * Convenciones:
 *   - `path` es relativo a la raíz del repo. Desde el home se usa tal cual
 *     (href = tool.path). Desde una página de herramienta, la vuelta al
 *     índice es '../../index.html'.
 *   - Cada herramienta vive en tools/<id>/ con exactamente 2 archivos:
 *     index.html + tool.js.
 *   - Para añadir una herramienta nueva: crea su carpeta y agrega una
 *     entrada aquí. No hay que tocar nada más.
 *   - `status`: 'estable' | 'experimental' (se muestra como badge en la UI).
 *
 * Módulo sin dependencias: no importa nada, funciona en cualquier página.
 */

/**
 * @typedef {Object} Category
 * @property {string} id    Identificador usado en filtros y en cada Tool.
 * @property {string} label Nombre visible en la interfaz.
 * @property {string} icon  Emoji representativo (sin archivos binarios).
 */

/**
 * @typedef {Object} Tool
 * @property {string} id          Identificador único = nombre de su carpeta.
 * @property {string} name        Nombre visible.
 * @property {string} description Frase breve para la card del home.
 * @property {string} category    id de una Category.
 * @property {string[]} tags      Términos de búsqueda (minúsculas, sin acentos).
 * @property {string} path        Ruta relativa a la raíz: 'tools/<id>/'.
 * @property {string} icon        Emoji de la card.
 * @property {'estable'|'experimental'} status
 */

/** Congela recursivamente para que nadie mute el catálogo en runtime. */
function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) deepFreeze(value[key]);
  }
  return value;
}

/** @type {ReadonlyArray<Category>} */
export const CATEGORIES = deepFreeze([
  { id: 'generadores', label: 'Generadores', icon: '⚙️' },
  { id: 'conversores', label: 'Conversores', icon: '🔄' },
  { id: 'texto-datos', label: 'Texto y datos', icon: '📝' },
  { id: 'calculadoras', label: 'Calculadoras', icon: '🧮' },
  { id: 'css-dev', label: 'CSS y desarrollo', icon: '💻' },
  { id: 'extras', label: 'Productividad y juguetes', icon: '🕹️' },
]);

/** @type {Tool[]} */
const RAW_TOOLS = [
  // ── Generadores ──────────────────────────────────────────────────────
  {
    id: 'qr-generator',
    name: 'Generador QR',
    description: 'Crea códigos QR desde texto o URLs, ajusta el tamaño y descárgalos como PNG.',
    category: 'generadores',
    tags: ['qr', 'codigo', 'url', 'imagen', 'png', 'wifi'],
    path: 'tools/qr-generator/',
    icon: '📱',
    status: 'estable',
  },
  {
    id: 'password-generator',
    name: 'Generador de contraseñas',
    description: 'Genera contraseñas seguras con aleatoriedad criptográfica y medidor de fuerza.',
    category: 'generadores',
    tags: ['contrasena', 'password', 'seguridad', 'aleatorio', 'criptografia'],
    path: 'tools/password-generator/',
    icon: '🔐',
    status: 'estable',
  },
  {
    id: 'uuid-generator',
    name: 'Generador UUID',
    description: 'Genera UUID v4 individuales o en lote, listos para copiar.',
    category: 'generadores',
    tags: ['uuid', 'guid', 'identificador', 'lote', 'v4'],
    path: 'tools/uuid-generator/',
    icon: '🆔',
    status: 'estable',
  },
  {
    id: 'lorem-generator',
    name: 'Generador Lorem Ipsum',
    description: 'Produce texto lorem ipsum por párrafos, frases o palabras.',
    category: 'generadores',
    tags: ['lorem', 'ipsum', 'texto', 'placeholder', 'relleno', 'maqueta'],
    path: 'tools/lorem-generator/',
    icon: '📄',
    status: 'estable',
  },
  {
    id: 'hash-generator',
    name: 'Generador de hashes',
    description: 'Calcula hashes SHA-1, SHA-256, SHA-384 y SHA-512 de cualquier texto.',
    category: 'generadores',
    tags: ['hash', 'sha', 'sha256', 'sha512', 'checksum', 'criptografia'],
    path: 'tools/hash-generator/',
    icon: '#️⃣',
    status: 'estable',
  },

  // ── Conversores ──────────────────────────────────────────────────────
  {
    id: 'unit-converter',
    name: 'Conversor de unidades',
    description: 'Convierte longitud, masa, temperatura, área, velocidad y datos.',
    category: 'conversores',
    tags: ['unidades', 'longitud', 'masa', 'peso', 'temperatura', 'velocidad', 'metros'],
    path: 'tools/unit-converter/',
    icon: '📏',
    status: 'estable',
  },
  {
    id: 'base-converter',
    name: 'Conversor de bases',
    description: 'Convierte números entre binario, octal, decimal y hexadecimal al instante.',
    category: 'conversores',
    tags: ['binario', 'octal', 'decimal', 'hexadecimal', 'base', 'numerico'],
    path: 'tools/base-converter/',
    icon: '🔢',
    status: 'estable',
  },
  {
    id: 'color-converter',
    name: 'Conversor de colores',
    description: 'Convierte colores entre HEX, RGB y HSL con selector y vista previa.',
    category: 'conversores',
    tags: ['color', 'hex', 'rgb', 'hsl', 'picker', 'paleta'],
    path: 'tools/color-converter/',
    icon: '🎨',
    status: 'estable',
  },
  {
    id: 'case-converter',
    name: 'Conversor de mayúsculas',
    description: 'Transforma texto a camelCase, snake_case, kebab-case, PascalCase y más.',
    category: 'conversores',
    tags: ['camelcase', 'snake', 'kebab', 'pascal', 'mayusculas', 'minusculas', 'capitalizar'],
    path: 'tools/case-converter/',
    icon: '🔠',
    status: 'estable',
  },
  {
    id: 'timestamp-converter',
    name: 'Conversor Unix ↔ fecha',
    description: 'Convierte timestamps Unix a fechas legibles y viceversa.',
    category: 'conversores',
    tags: ['unix', 'timestamp', 'epoch', 'fecha', 'hora', 'utc'],
    path: 'tools/timestamp-converter/',
    icon: '🕒',
    status: 'estable',
  },
  {
    id: 'csv-json-converter',
    name: 'CSV ↔ JSON',
    description: 'Convierte datos entre CSV y JSON en ambas direcciones.',
    category: 'conversores',
    tags: ['csv', 'json', 'tabla', 'delimitador', 'datos', 'exportar'],
    path: 'tools/csv-json-converter/',
    icon: '📊',
    status: 'estable',
  },
  {
    id: 'roman-converter',
    name: 'Números romanos',
    description: 'Convierte números a romanos y romanos a números con validación.',
    category: 'conversores',
    tags: ['romanos', 'numeros', ' romano', 'clasico'],
    path: 'tools/roman-converter/',
    icon: '🏛️',
    status: 'estable',
  },

  // ── Texto y datos ────────────────────────────────────────────────────
  {
    id: 'json-formatter',
    name: 'Formateador JSON',
    description: 'Formatea, valida y minifica JSON señalando errores con precisión.',
    category: 'texto-datos',
    tags: ['json', 'formatear', 'validar', 'minificar', 'pretty', 'indentar'],
    path: 'tools/json-formatter/',
    icon: '🧾',
    status: 'estable',
  },
  {
    id: 'text-stats',
    name: 'Estadísticas de texto',
    description: 'Cuenta palabras, caracteres y frases, y estima el tiempo de lectura.',
    category: 'texto-datos',
    tags: ['palabras', 'caracteres', 'contador', 'lectura', 'frases', 'estadisticas'],
    path: 'tools/text-stats/',
    icon: '🔡',
    status: 'estable',
  },
  {
    id: 'diff-checker',
    name: 'Comparador de textos',
    description: 'Compara dos textos y resalta sus diferencias línea a línea.',
    category: 'texto-datos',
    tags: ['diff', 'comparar', 'diferencias', 'texto', 'versiones'],
    path: 'tools/diff-checker/',
    icon: '⚖️',
    status: 'estable',
  },
  {
    id: 'slug-generator',
    name: 'Generador de slugs',
    description: 'Convierte títulos en slugs limpios para URLs, sin acentos ni símbolos.',
    category: 'texto-datos',
    tags: ['slug', 'url', 'seo', 'amigable', 'titulo', 'permalink'],
    path: 'tools/slug-generator/',
    icon: '🔗',
    status: 'estable',
  },
  {
    id: 'base64-tool',
    name: 'Base64',
    description: 'Codifica y decodifica texto en Base64 con soporte completo de UTF-8.',
    category: 'texto-datos',
    tags: ['base64', 'encode', 'decode', 'codificar', 'decodificar', 'utf8'],
    path: 'tools/base64-tool/',
    icon: '🧬',
    status: 'estable',
  },
  {
    id: 'url-encoder',
    name: 'Codificador URL',
    description: 'Codifica y decodifica URLs y analiza sus parámetros de consulta.',
    category: 'texto-datos',
    tags: ['url', 'encode', 'decode', 'query', 'params', 'percent', 'uri'],
    path: 'tools/url-encoder/',
    icon: '🌐',
    status: 'estable',
  },

  // ── Calculadoras ─────────────────────────────────────────────────────
  {
    id: 'percentage-calculator',
    name: 'Calculadora de porcentajes',
    description: 'Calcula porcentajes, variaciones, aumentos y descuentos.',
    category: 'calculadoras',
    tags: ['porcentaje', 'descuento', 'aumento', 'variacion', 'rebaja'],
    path: 'tools/percentage-calculator/',
    icon: '💯',
    status: 'estable',
  },
  {
    id: 'bmi-calculator',
    name: 'Calculadora IMC',
    description: 'Calcula tu índice de masa corporal con clasificación de la OMS.',
    category: 'calculadoras',
    tags: ['imc', 'bmi', 'peso', 'salud', 'corporal', 'altura'],
    path: 'tools/bmi-calculator/',
    icon: '🧍',
    status: 'estable',
  },
  {
    id: 'date-calculator',
    name: 'Calculadora de fechas',
    description: 'Calcula diferencias entre fechas y suma o resta días.',
    category: 'calculadoras',
    tags: ['fechas', 'dias', 'diferencia', 'sumar', 'restar', 'calendario'],
    path: 'tools/date-calculator/',
    icon: '📅',
    status: 'estable',
  },
  {
    id: 'loan-calculator',
    name: 'Calculadora de préstamos',
    description: 'Calcula cuotas, intereses y tabla de amortización de préstamos.',
    category: 'calculadoras',
    tags: ['prestamo', 'cuota', 'interes', 'amortizacion', 'hipoteca', 'finanzas'],
    path: 'tools/loan-calculator/',
    icon: '🏦',
    status: 'estable',
  },
  {
    id: 'tip-calculator',
    name: 'Calculadora de propinas',
    description: 'Calcula propinas y divide la cuenta entre varias personas.',
    category: 'calculadoras',
    tags: ['propina', 'cuenta', 'dividir', 'restaurante', 'tip'],
    path: 'tools/tip-calculator/',
    icon: '🍽️',
    status: 'estable',
  },

  // ── CSS y desarrollo ─────────────────────────────────────────────────
  {
    id: 'css-gradient',
    name: 'Generador de gradientes',
    description: 'Diseña gradientes lineales y radiales con vista previa y CSS listo para copiar.',
    category: 'css-dev',
    tags: ['css', 'gradiente', 'linear', 'radial', 'fondo', 'background'],
    path: 'tools/css-gradient/',
    icon: '🌈',
    status: 'estable',
  },
  {
    id: 'box-shadow',
    name: 'Generador de sombras CSS',
    description: 'Crea sombras CSS con controles deslizantes y vista previa en vivo.',
    category: 'css-dev',
    tags: ['css', 'sombra', 'box-shadow', 'diseno', 'elevacion'],
    path: 'tools/box-shadow/',
    icon: '🌓',
    status: 'estable',
  },
  {
    id: 'regex-tester',
    name: 'Probador de RegExp',
    description: 'Prueba expresiones regulares con resaltado de coincidencias y grupos.',
    category: 'css-dev',
    tags: ['regex', 'regexp', 'expresion', 'regular', 'match', 'grupos', 'flags'],
    path: 'tools/regex-tester/',
    icon: '🎯',
    status: 'estable',
  },
  {
    id: 'html-entities',
    name: 'Entidades HTML',
    description: 'Escapa y desescapa entidades HTML de forma segura.',
    category: 'css-dev',
    tags: ['html', 'entidades', 'escapar', 'escape', 'unescape', 'amp'],
    path: 'tools/html-entities/',
    icon: '🏷️',
    status: 'estable',
  },

  // ── Productividad y juguetes ─────────────────────────────────────────
  {
    id: 'pomodoro-timer',
    name: 'Temporizador Pomodoro',
    description: 'Temporizador Pomodoro 25/5 con aviso sonoro generado en el navegador.',
    category: 'extras',
    tags: ['pomodoro', 'tiempo', 'productividad', 'foco', 'temporizador', 'descanso'],
    path: 'tools/pomodoro-timer/',
    icon: '🍅',
    status: 'estable',
  },
  {
    id: 'dice-roller',
    name: 'Lanzador de dados',
    description: 'Lanza dados de 4 a 100 caras con animación e historial de tiradas.',
    category: 'extras',
    tags: ['dados', 'd20', 'd6', 'aleatorio', 'juego', 'tirada'],
    path: 'tools/dice-roller/',
    icon: '🎲',
    status: 'estable',
  },
  {
    id: 'reaction-test',
    name: 'Test de reflejos',
    description: 'Mide tu tiempo de reacción y guarda tus mejores marcas.',
    category: 'extras',
    tags: ['reflejos', 'reaccion', 'tiempo', 'juego', 'milisegundos'],
    path: 'tools/reaction-test/',
    icon: '⚡',
    status: 'experimental',
  },
];

// ── Validación de integridad (falla rápido si el registro está mal) ────
const categoryIds = new Set(CATEGORIES.map((category) => category.id));
const seenIds = new Set();

for (const tool of RAW_TOOLS) {
  if (seenIds.has(tool.id)) {
    throw new Error(`[registry] id duplicado: "${tool.id}"`);
  }
  seenIds.add(tool.id);

  if (!categoryIds.has(tool.category)) {
    throw new Error(`[registry] categoría desconocida "${tool.category}" en "${tool.id}"`);
  }
  if (tool.path !== `tools/${tool.id}/`) {
    throw new Error(`[registry] path inválido en "${tool.id}": debe ser "tools/${tool.id}/"`);
  }
}

/** @type {ReadonlyArray<Tool>} */
export const TOOLS = deepFreeze(RAW_TOOLS);

// ── Helpers de consulta ────────────────────────────────────────────────

/**
 * Normaliza texto para búsqueda: minúsculas, sin acentos ni diacríticos
 * (la ñ pasa a n) y sin espacios sobrantes. Exportado para que app.js
 * use exactamente el mismo criterio.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Busca una herramienta por su id.
 * @param {string} id
 * @returns {Tool|null}
 */
export function getToolById(id) {
  return TOOLS.find((tool) => tool.id === id) ?? null;
}

/**
 * Busca una categoría por su id.
 * @param {string} id
 * @returns {Category|null}
 */
export function getCategoryById(id) {
  return CATEGORIES.find((category) => category.id === id) ?? null;
}

/**
 * Devuelve las herramientas de una categoría, en orden del registro.
 * @param {string} categoryId
 * @returns {Tool[]}
 */
export function getToolsByCategory(categoryId) {
  return TOOLS.filter((tool) => tool.category === categoryId);
}

// Índice de búsqueda precalculado: id → texto normalizado donde buscar.
const SEARCH_INDEX = new Map(
  TOOLS.map((tool) => {
    const category = getCategoryById(tool.category);
    const haystack = normalizeText(
      [tool.id, tool.name, tool.description, category ? category.label : '', ...tool.tags].join(' ')
    );
    return [tool.id, haystack];
  })
);

/**
 * Filtra el catálogo por texto libre y categoría.
 * La búsqueda es multi-término (AND): cada palabra debe aparecer en
 * nombre, descripción, tags, id o nombre de categoría. Sin acentos.
 * @param {{ query?: string, category?: string }} [options]
 *        category: id de categoría, o 'todas' (por defecto) para no filtrar.
 * @returns {Tool[]} Nuevo array; el registro nunca se muta.
 */
export function filterTools({ query = '', category = 'todas' } = {}) {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);

  return TOOLS.filter((tool) => {
    if (category !== 'todas' && tool.category !== category) return false;
    if (terms.length === 0) return true;

    const haystack = SEARCH_INDEX.get(tool.id) ?? '';
    return terms.every((term) => haystack.includes(term));
  });
}
