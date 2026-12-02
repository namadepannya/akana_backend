const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PaperSpec = sequelize.define('PaperSpec', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  paper_type: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  thickness: {
    type: DataTypes.STRING(50),  // bisa disesuaikan ke INTEGER/DECIMAL kalau angkanya fix
    allowNull: true
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  underscored: true,
  timestamps: true, // otomatis generate created_at & updated_at
  tableName: 'paper_specs'
});

module.exports = PaperSpec;
