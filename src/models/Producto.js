const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Producto = sequelize.define(
  'Producto',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING(120), allowNull: false },
    categoria: { type: DataTypes.ENUM('Ropa', 'Accesorios', 'Maquillaje'), allowNull: false },
    precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    imagen: { type: DataTypes.STRING(300), allowNull: true },
    // Eliminación lógica: 1 = activo, 0 = eliminado
    estado: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 1 },
  },
  { tableName: 'productos', timestamps: true }
);

module.exports = Producto;
