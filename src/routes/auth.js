const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Usuario, LogAcceso } = require('../models');
const { evaluarFortaleza } = require('../utils/password');
const captcha = require('../utils/captcha');
const { ipDe, browserDe } = require('../utils/cliente');
const { enviarRecuperacion } = require('../utils/mailer');
const { verificarToken } = require('../middlewares/auth');

const router = express.Router();
const MAX = () => Number(process.env.MAX_INTENTOS) || 3;
const MIN_BLOQUEO = () => Number(process.env.BLOQUEO_MINUTOS) || 5;
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

function log(usuario, req, evento) {
  return LogAcceso.create({ usuario, ip: ipDe(req), evento, browser: browserDe(req) });
}

// GET /api/auth/captcha -> { id, svg }
router.get('/captcha', (req, res) => res.json(captcha.generar()));

// POST /api/auth/fortaleza -> { fortaleza } (para la barra de color del frontend)
router.post('/fortaleza', (req, res) => {
  res.json({ fortaleza: evaluarFortaleza(req.body.password) });
});

// POST /api/auth/registro
router.post('/registro', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || nombre.trim().length < 3)
      return res.status(400).json({ mensaje: 'El nombre debe tener al menos 3 caracteres' });
    if (!emailOk(email)) return res.status(400).json({ mensaje: 'Correo no válido' });

    const fortaleza = evaluarFortaleza(password);
    if (fortaleza === 'debil')
      return res.status(400).json({
        mensaje: 'Contraseña débil: usa mínimo 8 caracteres con mayúsculas, minúsculas, números y símbolos',
        fortaleza,
      });

    if (await Usuario.findOne({ where: { email: email.toLowerCase() } }))
      return res.status(409).json({ mensaje: 'Ese correo ya está registrado' });

    const hash = await bcrypt.hash(password, 10);
    const u = await Usuario.create({
      nombre: nombre.trim(),
      email: email.toLowerCase(),
      password: hash,
      fortaleza,
      rol: 'vendedor', // el rol admin solo lo asigna otro admin / seed
    });
    res.status(201).json({ mensaje: 'Usuario registrado', fortaleza, id: u.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error del servidor' });
  }
});

// POST /api/auth/login  { email, password, captchaId, captchaTexto }
router.post('/login', async (req, res) => {
  try {
    const { email, password, captchaId, captchaTexto } = req.body;
    if (!emailOk(email) || !password)
      return res.status(400).json({ mensaje: 'Correo y contraseña son obligatorios' });

    if (!captcha.validar(captchaId, captchaTexto))
      return res.status(400).json({ mensaje: 'CAPTCHA incorrecto o vencido', captchaInvalido: true });

    const correo = email.toLowerCase();
    const u = await Usuario.findOne({ where: { email: correo, estado: 1 } });
    if (!u) {
      await log(correo, req, 'fallido');
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    // ¿Sigue bloqueado?
    if (u.bloqueado_hasta && u.bloqueado_hasta > new Date()) {
      const min = Math.ceil((u.bloqueado_hasta - new Date()) / 60000);
      return res.status(423).json({
        mensaje: `Cuenta bloqueada por intentos fallidos. Intenta de nuevo en ${min} min.`,
      });
    }
    // Venció el bloqueo: reiniciar contador
    if (u.bloqueado_hasta) {
      u.intentos_fallidos = 0;
      u.bloqueado_hasta = null;
    }

    if (!(await bcrypt.compare(password, u.password))) {
      u.intentos_fallidos += 1;
      if (u.intentos_fallidos >= MAX()) {
        u.bloqueado_hasta = new Date(Date.now() + MIN_BLOQUEO() * 60000);
        await u.save();
        await log(correo, req, 'bloqueo');
        return res.status(423).json({
          mensaje: `Superaste ${MAX()} intentos. Cuenta bloqueada ${MIN_BLOQUEO()} minutos.`,
        });
      }
      await u.save();
      await log(correo, req, 'fallido');
      return res.status(401).json({
        mensaje: `Credenciales incorrectas. Te quedan ${MAX() - u.intentos_fallidos} intento(s).`,
      });
    }

    u.intentos_fallidos = 0;
    u.bloqueado_hasta = null;
    await u.save();
    await log(correo, req, 'ingreso');

    const token = jwt.sign({ id: u.id, email: u.email, nombre: u.nombre, rol: u.rol }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES || '2h',
    });
    res.json({ token, usuario: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error del servidor' });
  }
});

// POST /api/auth/logout  (registra la salida en el log)
router.post('/logout', verificarToken, async (req, res) => {
  await log(req.usuario.email, req, 'salida');
  res.json({ mensaje: 'Sesión cerrada' });
});

// POST /api/auth/olvide  { email }  -> genera token de recuperación
router.post('/olvide', async (req, res) => {
  const generico = { mensaje: 'Si el correo existe, te enviamos un enlace para restablecer tu contraseña.' };
  try {
    const { email } = req.body;
    if (!emailOk(email)) return res.status(400).json({ mensaje: 'Correo no válido' });
    const u = await Usuario.findOne({ where: { email: email.toLowerCase(), estado: 1 } });
    if (u) {
      const token = crypto.randomBytes(32).toString('hex');
      u.reset_token = crypto.createHash('sha256').update(token).digest('hex');
      u.reset_expira = new Date(Date.now() + 15 * 60000);
      await u.save();
      const base = process.env.FRONTEND_URL || 'http://localhost:5173';
      await enviarRecuperacion(u.email, `${base}/restablecer?token=${token}`);
    }
    res.json(generico); // misma respuesta exista o no el correo
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error del servidor' });
  }
});

// POST /api/auth/restablecer  { token, password }
router.post('/restablecer', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token) return res.status(400).json({ mensaje: 'Token requerido' });
    const fortaleza = evaluarFortaleza(password);
    if (fortaleza === 'debil')
      return res.status(400).json({ mensaje: 'Contraseña débil', fortaleza });

    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const u = await Usuario.findOne({ where: { reset_token: hash } });
    if (!u || !u.reset_expira || u.reset_expira < new Date())
      return res.status(400).json({ mensaje: 'Enlace inválido o vencido' });

    u.password = await bcrypt.hash(password, 10);
    u.fortaleza = fortaleza;
    u.reset_token = null;
    u.reset_expira = null;
    u.intentos_fallidos = 0;
    u.bloqueado_hasta = null;
    await u.save();
    res.json({ mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error del servidor' });
  }
});

module.exports = router;
