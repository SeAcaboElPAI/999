import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ALLOWED_ECC = new Set(['L', 'M', 'Q', 'H']);

app.disable('x-powered-by');

// Endpoint local para generar códigos QR reales en PNG sin dependencias externas/CDN
app.get('/api/qr', async (req, res) => {
  const rawText = typeof req.query.text === 'string' ? req.query.text : '';
  const text = rawText.trim();
  if (!text) {
    return res.status(400).json({ error: 'Introduce un texto o URL válido.' });
  }
  if (text.length > 2048) {
    return res.status(400).json({ error: 'El texto no puede superar los 2048 caracteres.' });
  }

  const parsedSize = Number.parseInt(String(req.query.size ?? '320'), 10);
  const size = Number.isFinite(parsedSize) ? Math.min(1024, Math.max(120, parsedSize)) : 320;

  const parsedMargin = Number.parseInt(String(req.query.margin ?? '2'), 10);
  const margin = Number.isFinite(parsedMargin) ? Math.min(10, Math.max(0, parsedMargin)) : 2;

  const rawEcc = typeof req.query.ecc === 'string' ? req.query.ecc.toUpperCase() : 'M';
  const errorCorrectionLevel = ALLOWED_ECC.has(rawEcc) ? rawEcc : 'M';

  const rawDark = typeof req.query.dark === 'string' ? req.query.dark : '#0f172a';
  const rawLight = typeof req.query.light === 'string' ? req.query.light : '#ffffff';
  const dark = HEX_COLOR_RE.test(rawDark) ? rawDark : '#0f172a';
  const light = HEX_COLOR_RE.test(rawLight) ? rawLight : '#ffffff';

  try {
    const buffer = await QRCode.toBuffer(text, {
      type: 'png',
      width: size,
      margin,
      errorCorrectionLevel,
      color: { dark, light },
    });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'no-store');
    if (req.query.download === '1') {
      res.setHeader('Content-Disposition', 'attachment; filename="qr-77.png"');
    }
    return res.send(buffer);
  } catch (err) {
    console.error('[qr] Error generando QR:', err);
    return res.status(500).json({ error: 'No se pudo generar el código QR.' });
  }
});

// Archivos estáticos del proyecto
app.use(express.static(__dirname, {
  extensions: ['html'],
  index: 'index.html',
  setHeaders(res, filePath) {
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    }
  },
}));

// Respuesta 404 amigable en español
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Ruta no encontrada.' });
  }
  return res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`77 disponible en http://${HOST}:${PORT}`);
});
