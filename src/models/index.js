const sequelize = require('../config/db');
const Usuario = require('./Usuario');
const Producto = require('./Producto');
const LogAcceso = require('./LogAcceso');

module.exports = { sequelize, Usuario, Producto, LogAcceso };
