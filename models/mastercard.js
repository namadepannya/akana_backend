const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Mastercard = sequelize.define('Mastercard', {
  nomc: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    allowNull: false,
    // ✅ TAMBAHAN: Default value dari function PostgreSQL
    defaultValue: sequelize.literal("generate_nomc()")
  },
  customer_id: { type: DataTypes.INTEGER },
  nama_barang: { type: DataTypes.STRING(255), allowNull: false },
  type_box_id: { type: DataTypes.INTEGER },
  panjang: { type: DataTypes.INTEGER, allowNull: false },
  lebar: { type: DataTypes.INTEGER, allowNull: false },
  tinggi: { type: DataTypes.INTEGER, allowNull: false },
  flute_id: { type: DataTypes.INTEGER },
  inner_paper_id: { type: DataTypes.INTEGER },
  medium_paper_id: { type: DataTypes.INTEGER },
  outer_paper_id: { type: DataTypes.INTEGER },
  colors_count: { type: DataTypes.INTEGER },
  colors: { type: DataTypes.JSONB },
  warna_1: { type: DataTypes.STRING(100) },
  warna_2: { type: DataTypes.STRING(100) },
  warna_3: { type: DataTypes.STRING(100) },
  warna_4: { type: DataTypes.STRING(100) },
  joint_type: { type: DataTypes.STRING(100) },
  pcs_per_ikat: { type: DataTypes.INTEGER },
  type_packing: { type: DataTypes.STRING(100) },
  created_by: { type: DataTypes.INTEGER },
  updated_by: { type: DataTypes.INTEGER },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  is_lock: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
  underscored: true,
  timestamps: true,
  tableName: 'mastercards'
});

module.exports = Mastercard;