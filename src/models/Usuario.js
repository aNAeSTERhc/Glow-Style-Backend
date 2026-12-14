const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Usuario = sequelize.define(
  'Usuario',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(100), allowNull: false }, // hash bcrypt
    fortaleza: { type: DataTypes.ENUM('debil', 'intermedia', 'fuerte'), allowNull: false },
    rol: { type: DataTypes.ENUM('admin', 'vendedor'), allowNull: false, defaultValue: 'vendedor' },
    intentos_fallidos: { type: DataTypes.INTEGER, defaultValue: 0 },
    bloqueado_hasta: { type: DataTypes.DATE, allowNull: true },
    reset_token: { type: DataTypes.STRING(64), allowNull: true }, // hash sha256 del token
    reset_expira: { type: DataTypes.DATE, allowNull: true },
    estado: { type: DataTypes.TINYINT, defaultValue: 1 },
  },
  { tableName: 'usuarios', timestamps: true }
);

module.exports = Usuario;
