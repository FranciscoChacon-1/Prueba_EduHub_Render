require('dotenv').config();
const { Sequelize } = require('sequelize');

// Crear una instancia de Sequelize con SSL para Render
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false, // Opcional: desactivar logs SQL
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false, // Render usa certificados auto-firmados
    },
  },
});

// Función para conectar a la base de datos
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a la base de datos exitosa');
  } catch (err) {
    console.error('❌ No se pudo conectar a la base de datos:', err);
    process.exit(1);
  }
};

// 🔹 Llama la función para probar la conexión directamente
connectDB();

module.exports = { sequelize, connectDB };
