// Evalúa la fortaleza: debil / intermedia / fuerte
function evaluarFortaleza(pw = '') {
  let puntos = 0;
  if (pw.length >= 8) puntos++;
  if (pw.length >= 12) puntos++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) puntos++;
  if (/\d/.test(pw)) puntos++;
  if (/[^A-Za-z0-9]/.test(pw)) puntos++;

  if (pw.length < 8 || puntos <= 2) return 'debil';
  if (puntos <= 4) return 'intermedia';
  return 'fuerte';
}

module.exports = { evaluarFortaleza };
