const svgCaptcha = require('svg-captcha');
const crypto = require('crypto');

// Almacén en memoria: id -> { texto, expira }
const store = new Map();
const TTL = 5 * 60 * 1000;

function limpiar() {
  const ahora = Date.now();
  for (const [id, v] of store) if (v.expira < ahora) store.delete(id);
}

function generar() {
  limpiar();
  const c = svgCaptcha.create({ size: 5, noise: 3, color: true, ignoreChars: '0oO1iIl' });
  const id = crypto.randomUUID();
  store.set(id, { texto: c.text.toLowerCase(), expira: Date.now() + TTL });
  return { id, svg: c.data };
}

// Cada captcha sirve una sola vez
function validar(id, texto) {
  const v = store.get(id);
  store.delete(id);
  if (!v || v.expira < Date.now() || !texto) return false;
  return v.texto === String(texto).trim().toLowerCase();
}

module.exports = { generar, validar };
