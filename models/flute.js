const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const TypeBox = require('./typeBox'); // karena ada relasi type_box_id

const Flute = sequelize.define('Flute', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  type_box_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: TypeBox,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  kode_flute: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  joint: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  plap: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  p1: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  l1: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  p2: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  l2: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  tinggi: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  underscored: true,
  timestamps: true, // created_at & updated_at
  tableName: 'flutes'
});

// Relasi ke TypeBox
Flute.belongsTo(TypeBox, { foreignKey: 'type_box_id', as: 'typeBox' });

module.exports = Flute;
