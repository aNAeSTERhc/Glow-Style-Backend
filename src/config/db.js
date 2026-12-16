require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'glow_style',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false,
    dialectOptions:
      process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {},
  }
);

sequelize.authenticate()
  .then(() => console.log('Conexión a TiDB exitosa'))
  .catch((error) => console.error('ERROR DETALLADO DE TI DB:', error));

module.exports = sequelize;
