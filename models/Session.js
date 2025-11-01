const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Session = sequelize.define('sesiones', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_curso: { type: DataTypes.INTEGER, allowNull: false },
  id_sala: { type: DataTypes.STRING, allowNull: true }, // roomId de Stream
  hora_inicio: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  hora_fin: { type: DataTypes.DATE, allowNull: true },
  estado: { type: DataTypes.STRING, allowNull: false, defaultValue: 'activa' } // activa | finalizada
}, {
  tableName: 'sesiones',
  timestamps: false,
});

module.exports = Session;
