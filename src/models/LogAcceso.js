const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const LogAcceso = sequelize.define(
  'LogAcceso',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    usuario: { type: DataTypes.STRING(120), allowNull: false },
    ip: { type: DataTypes.STRING(60) },
    evento: {
      type: DataTypes.ENUM('ingreso', 'salida', 'fallido', 'bloqueo'),
      allowNull: false,
    },
    browser: { type: DataTypes.STRING(255) },
    fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { tableName: 'logs_acceso', timestamps: false }
);

module.exports = LogAcceso;
