require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const { sequelize, Usuario, Producto } = require('../models');
const { evaluarFortaleza } = require('../utils/password');

(async () => {
  // Crea la BD si no existe (útil en XAMPP)
  const cx = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
  });
  await cx.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'glow_style'}\` CHARACTER SET utf8mb4`);
  await cx.end();

  await sequelize.sync();

  const pw = 'Admin#2026x';
  if (!(await Usuario.findOne({ where: { email: 'admin@glowstyle.com' } }))) {
    await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@glowstyle.com',
      password: await bcrypt.hash(pw, 10),
      fortaleza: evaluarFortaleza(pw),
      rol: 'admin',
    });
    console.log(`Admin creado: admin@glowstyle.com / ${pw}`);
  }

  if ((await Producto.count()) === 0) {
    await Producto.bulkCreate([
      { nombre: 'Vestido Elegante Verano', categoria: 'Ropa', precio: 45, stock: 12 },
      { nombre: 'Chaqueta Casual Chic', categoria: 'Ropa', precio: 65, stock: 8 },
      { nombre: 'Blusa Satinada', categoria: 'Ropa', precio: 32, stock: 20 },
      { nombre: 'Collar Dorado Minimalista', categoria: 'Accesorios', precio: 22, stock: 30 },
      { nombre: 'Bolso de Mano Elegante', categoria: 'Accesorios', precio: 55, stock: 10 },
      { nombre: 'Gafas de Sol Estilo Vintage', categoria: 'Accesorios', precio: 28, stock: 15 },
      { nombre: 'Labial Mate Larga Duración', categoria: 'Maquillaje', precio: 18, stock: 40 },
      { nombre: 'Paleta de Sombras Nude', categoria: 'Maquillaje', precio: 35, stock: 18 },
      { nombre: 'Base de Maquillaje Hidratante', categoria: 'Maquillaje', precio: 29, stock: 25 },
    ]);
    console.log('Productos de ejemplo creados');
  }
  console.log('Listo.');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
