require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const app = express();
app.set('trust proxy', true); // para obtener la IP real detrás de Render/Railway
app.use(cors({ origin: process.env.FRONTEND_URL || true }));
app.use(express.json());

app.get('/api', (req, res) => res.json({ mensaje: 'API Glow & Style funcionando' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/reportes', require('./routes/reportes'));
app.use('/api/estadisticas', require('./routes/estadisticas'));
app.use('/api/logs', require('./routes/logs'));

app.use((req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' }));

const PORT = process.env.PORT || 3000;
sequelize
  .sync()
  .then(() => app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}/api`)))
  .catch((e) => { console.error('No se pudo conectar a la BD:', e.message); process.exit(1); });
