const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Class = sequelize.define('sesiones', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_curso: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  id_sala: {
    type: DataTypes.STRING
  },
  hora_inicio: {
    type: DataTypes.DATE,
    allowNull: false
  },
  hora_fin: {
    type: DataTypes.DATE
  },
  estado: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'activa'
  }
}, {
  tableName: 'sesiones',
  timestamps: false
});

module.exports = Class;
