const express = require('express');
const { fn, col, literal } = require('sequelize');
const { Producto } = require('../models');
const { verificarToken } = require('../middlewares/auth');

const router = express.Router();
router.use(verificarToken);

// GET /api/estadisticas/productos-por-categoria
// Devuelve { labels, cantidades, valores } listo para Chart.js (barras / torta)
router.get('/productos-por-categoria', async (req, res) => {
  const filas = await Producto.findAll({
    where: { estado: 1 },
    attributes: [
      'categoria',
      [fn('COUNT', col('id')), 'cantidad'],
      [fn('SUM', literal('precio * stock')), 'valor'],
    ],
    group: ['categoria'],
    raw: true,
  });
  res.json({
    labels: filas.map((f) => f.categoria),
    cantidades: filas.map((f) => Number(f.cantidad)),
    valores: filas.map((f) => Number(f.valor) || 0),
  });
});

module.exports = router;
