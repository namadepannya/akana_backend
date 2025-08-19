const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Customer = require('./customer');
const Flute = require('./flute');
const PaperSpec = require('./PaperSpec');
const Mastercard = sequelize.define('Mastercard', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nomc: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Customer,
      key: 'id'
    }
  },
  nama_barang: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  panjang: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false
  },
  lebar: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false
  },
  tinggi: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false
  },
  flute_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Flute,
      key: 'id'
    }
  },
  inner_paper_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: PaperSpec,
      key: 'id'
    }
  },
  medium_paper_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: PaperSpec,
      key: 'id'
    }
  },
  outer_paper_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: PaperSpec,
      key: 'id'
    }
  },
  colors_count: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  colors: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  joint_type: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  pcs_per_ikat: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  type_packing: {
    type: DataTypes.STRING(100),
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
  },
  is_lock: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  underscored: true,
  timestamps: true,
  tableName: 'mastercards'
});

// RELATIONS
Mastercard.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
Mastercard.belongsTo(Flute, { foreignKey: 'flute_id', as: 'flute' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });


module.exports = Mastercard;
