const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  titulo: DataTypes.STRING,
  descripcion: DataTypes.TEXT,
  id_profesor: DataTypes.INTEGER,
  fecha_creacion: DataTypes.DATE,
  fecha_actualizacion: DataTypes.DATE
}, {
  tableName: 'cursos',   // 👈 fuerza el nombre correcto de tabla
  timestamps: false,     // 👈 evita que agregue createdAt/updatedAt
  freezeTableName: true  // 👈 no pluraliza el nombre de tabla
});

module.exports = Course;
