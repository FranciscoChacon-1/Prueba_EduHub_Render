const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/db').sequelize;

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  correo: {  // Asegúrate de que "correo" se llame así
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  contrasena_cifrada: {
    type: DataTypes.STRING,
    allowNull: false
  },
  rol: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.NOW
  },
  fecha_actualizacion: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.NOW
  }
}, {
  tableName: 'usuarios',  // Asegúrate de que la tabla se llame "usuarios" en minúsculas
  timestamps: false  // Si no tienes campos createdAt/updatedAt
});

module.exports = User;
