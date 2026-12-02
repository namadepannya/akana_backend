// models/User.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'sales', 'dll', 'user'),
    allowNull: false
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  // new: last_active for presence
  last_active: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null
  }
}, {
  underscored: true,
  timestamps: true,
  tableName: 'users'
});

module.exports = User;
