const nodemailer = require('nodemailer');

async function enviarRecuperacion(email, enlace) {
  if (!process.env.SMTP_HOST) {
    // Modo desarrollo: sin SMTP se muestra el enlace en consola
    console.log(`\n[RECUPERACIÓN] Enlace para ${email}:\n${enlace}\n`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Recuperar contraseña - Glow & Style',
    html: `<p>Solicitaste restablecer tu contraseña.</p>
           <p><a href="${enlace}">Haz clic aquí para crear una nueva</a> (válido por 15 minutos).</p>
           <p>Si no fuiste tú, ignora este mensaje.</p>`,
  });
}

module.exports = { enviarRecuperacion };
