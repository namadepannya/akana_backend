const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PartisiLebar = sequelize.define('PartisiLebar', {
  idPartisiLebar: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nomc: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  ukuran: { type: DataTypes.INTEGER },
  qty: { type: DataTypes.INTEGER },
  jumlah_lubang: { type: DataTypes.INTEGER },
  flutes_id: { type: DataTypes.INTEGER },
  inner_paper_id: { type: DataTypes.INTEGER },
  medium_paper_id: { type: DataTypes.INTEGER },
  outer_paper_id: { type: DataTypes.INTEGER }
}, {
  underscored: false,
  timestamps: false,
  tableName: 'partisi_lebar'
});

module.exports = PartisiLebar;
