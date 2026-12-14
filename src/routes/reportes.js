const express = require('express');
const PDFDocument = require('pdfkit');
const { fn, col } = require('sequelize');
const { Producto } = require('../models');
const { verificarToken, permitir } = require('../middlewares/auth');

const router = express.Router();
router.use(verificarToken);

// GET /api/reportes/productos.pdf  -> reporte PDF del inventario activo
// (el frontend lo abre con ?token=... o lo descarga con fetch + Authorization)
router.get('/productos.pdf', permitir('admin', 'vendedor'), async (req, res) => {
  const productos = await Producto.findAll({ where: { estado: 1 }, order: [['categoria', 'ASC'], ['nombre', 'ASC']] });

  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename="reporte-productos.pdf"');
  doc.pipe(res);

  doc.fontSize(20).fillColor('#e85a71').text('GLOW & STYLE', { align: 'center' });
  doc.fontSize(14).fillColor('#222').text('Reporte de inventario de productos', { align: 'center' });
  doc.fontSize(9).fillColor('#666')
    .text(`Generado por ${req.usuario.nombre} el ${new Date().toLocaleString('es-BO')}`, { align: 'center' });
  doc.moveDown();

  const cols = [
    { t: 'N°', x: 40, w: 30 },
    { t: 'Producto', x: 70, w: 210 },
    { t: 'Categoría', x: 280, w: 90 },
    { t: 'Precio', x: 370, w: 70 },
    { t: 'Stock', x: 440, w: 50 },
    { t: 'Valor', x: 490, w: 70 },
  ];
  const fila = (y, vals, bold) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9).fillColor('#222');
    cols.forEach((c, i) => doc.text(String(vals[i]), c.x, y, { width: c.w, lineBreak: false }));
  };

  let y = doc.y;
  doc.rect(40, y - 3, 520, 16).fill('#faf5f6');
  fila(y, cols.map((c) => c.t), true);
  y += 18;

  let totalValor = 0;
  productos.forEach((p, i) => {
    if (y > 770) { doc.addPage(); y = 40; }
    const valor = Number(p.precio) * p.stock;
    totalValor += valor;
    fila(y, [i + 1, p.nombre, p.categoria, `$${Number(p.precio).toFixed(2)}`, p.stock, `$${valor.toFixed(2)}`]);
    y += 16;
  });

  doc.moveTo(40, y + 2).lineTo(560, y + 2).stroke('#ccc');
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#222')
    .text(`Total de productos: ${productos.length}     Valor del inventario: $${totalValor.toFixed(2)}`, 40, y + 10);
  doc.end();
});

module.exports = router;
