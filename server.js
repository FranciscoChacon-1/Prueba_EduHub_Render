const express = require('express');
const cors = require('cors');
const { connectDB, sequelize } = require('./config/db');

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Rutas principales
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/course'));
app.use('/api/classes', require('./routes/class'));
app.use('/api/live', require('./routes/live'));

// Puerto
const PORT = process.env.PORT || 5000;

// Iniciar servidor solo después de conectar a la base
const startServer = async () => {
  try {
    await connectDB(); // Conexión a la DB

    // Sincronización con Sequelize
    await sequelize.sync({ alter: true });
    console.log('🧩 Base de datos sincronizada correctamente');

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Error al iniciar el servidor:', err);
    process.exit(1);
  }
};

startServer();
