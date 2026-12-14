const express = require('express');
const { LogAcceso } = require('../models');
const { verificarToken, permitir } = require('../middlewares/auth');

const router = express.Router();

// GET /api/logs  (solo admin) ?usuario=correo
router.get('/', verificarToken, permitir('admin'), async (req, res) => {
  const where = {};
  if (req.query.usuario) where.usuario = req.query.usuario;
  const logs = await LogAcceso.findAll({ where, order: [['fecha', 'DESC']], limit: 500 });
  res.json(logs);
});

module.exports = router;
