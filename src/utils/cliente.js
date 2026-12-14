// IP y navegador del cliente para el log de acceso
function ipDe(req) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
    .toString()
    .split(',')[0]
    .trim();
  return ip.replace('::ffff:', '').replace('::1', '127.0.0.1');
}

function browserDe(req) {
  return (req.headers['user-agent'] || 'desconocido').slice(0, 255);
}

module.exports = { ipDe, browserDe };
