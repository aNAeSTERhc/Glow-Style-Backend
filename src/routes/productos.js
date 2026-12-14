const express = require('express');
const { Producto } = require('../models');
const { verificarToken, permitir } = require('../middlewares/auth');

const router = express.Router();
const CATEGORIAS = ['Ropa', 'Accesorios', 'Maquillaje'];

function validar(b) {
  const errores = [];
  if (!b.nombre || b.nombre.trim().length < 3) errores.push('El nombre debe tener al menos 3 caracteres');
  if (!CATEGORIAS.includes(b.categoria)) errores.push('Categoría no válida');
  if (b.precio === undefined || isNaN(b.precio) || Number(b.precio) <= 0) errores.push('El precio debe ser mayor a 0');
  if (b.stock === undefined || !Number.isInteger(Number(b.stock)) || Number(b.stock) < 0)
    errores.push('El stock debe ser un entero mayor o igual a 0');
  return errores;
}

router.use(verificarToken);

// LISTAR (solo activos; ?todos=true para admin incluye eliminados)
router.get('/', async (req, res) => {
  const where = {};
  if (!(req.query.todos === 'true' && req.usuario.rol === 'admin')) where.estado = 1;
  if (req.query.categoria) where.categoria = req.query.categoria;
  res.json(await Producto.findAll({ where, order: [['id', 'DESC']] }));
});

// OBTENER UNO
router.get('/:id', async (req, res) => {
  const p = await Producto.findOne({ where: { id: req.params.id, estado: 1 } });
  if (!p) return res.status(404).json({ mensaje: 'Producto no encontrado' });
  res.json(p);
});

// CREAR
router.post('/', permitir('admin', 'vendedor'), async (req, res) => {
  const errores = validar(req.body);
  if (errores.length) return res.status(400).json({ mensaje: 'Datos inválidos', errores });
  const { nombre, categoria, precio, stock, imagen } = req.body;
  const p = await Producto.create({ nombre: nombre.trim(), categoria, precio, stock, imagen });
  res.status(201).json(p);
});

// ACTUALIZAR
router.put('/:id', permitir('admin', 'vendedor'), async (req, res) => {
  const errores = validar(req.body);
  if (errores.length) return res.status(400).json({ mensaje: 'Datos inválidos', errores });
  const p = await Producto.findOne({ where: { id: req.params.id, estado: 1 } });
  if (!p) return res.status(404).json({ mensaje: 'Producto no encontrado' });
  const { nombre, categoria, precio, stock, imagen } = req.body;
  await p.update({ nombre: nombre.trim(), categoria, precio, stock, imagen });
  res.json(p);
});

// ELIMINACIÓN LÓGICA (estado = 0), solo admin
router.delete('/:id', permitir('admin'), async (req, res) => {
  const p = await Producto.findOne({ where: { id: req.params.id, estado: 1 } });
  if (!p) return res.status(404).json({ mensaje: 'Producto no encontrado' });
  await p.update({ estado: 0 });
  res.json({ mensaje: 'Producto eliminado (lógicamente)' });
});

// RESTAURAR, solo admin
router.patch('/:id/restaurar', permitir('admin'), async (req, res) => {
  const p = await Producto.findOne({ where: { id: req.params.id, estado: 0 } });
  if (!p) return res.status(404).json({ mensaje: 'Producto no encontrado' });
  await p.update({ estado: 1 });
  res.json({ mensaje: 'Producto restaurado', producto: p });
});

module.exports = router;
