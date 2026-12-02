// models/order.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  no_po: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    // ✅ Default value dari function PostgreSQL (akan kita buat)
    defaultValue: sequelize.literal("generate_no_po()")
  },
  no_mc: {
    type: DataTypes.STRING(50),
    allowNull: false,
    references: {
      model: 'mastercards',
      key: 'nomc'
    }
  },
  harga: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    defaultValue: 0
  },
  qty: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  status: {
  type: DataTypes.STRING(20),
  defaultValue: 'proses',
  validate: {
    isIn: [['proses', 'berhasil']]
  }
},
created_by: {
  type: DataTypes.INTEGER,
  allowNull: true,
  references: {
    model: 'users',
    key: 'id'
  }
},
bukti_penerimaan: {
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
  tableName: 'orders'
});

module.exports = Order;