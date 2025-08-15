const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TypeBox = sequelize.define('TypeBox', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  underscored: true,
  timestamps: true,
  tableName: 'type_boxes'
});

module.exports = TypeBox;
