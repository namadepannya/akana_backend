const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Mastercard = require('./mastercard');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  no_po: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  no_mc: {
    type: DataTypes.STRING(50),
    allowNull: false,
    references: {
      model: Mastercard,
      key: 'nomc'
    }
  },
  harga: {
    type: DataTypes.DECIMAL(15,2),
    allowNull: false
  },
  qty: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  underscored: true,
  timestamps: true,
  tableName: 'orders'
});

// RELATIONS
Order.belongsTo(Mastercard, { foreignKey: 'no_mc', targetKey: 'nomc', as: 'mastercard' });

module.exports = Order;
