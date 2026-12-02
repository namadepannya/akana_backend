// models/index.js
const sequelize = require('../config/database');

// Import SEMUA models TANPA relasi internal
const Mastercard = require('./mastercard');
const Customer = require('./customer');
const TypeBox = require('./typeBox');
const Flute = require('./flute');
const PaperSpec = require('./PaperSpec');
const Layer = require('./layer');
const Pad = require('./pad');
const PartisiPanjang = require('./partisiPanjang');
const PartisiLebar = require('./partisiLebar');
const Order = require('./order'); 
const User = require('./User');

// ========== SETUP SEMUA RELATIONS DI SINI ==========

// MASTERCARD RELATIONS
Mastercard.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
Mastercard.belongsTo(TypeBox, { foreignKey: 'type_box_id', as: 'typeBox' });
Mastercard.belongsTo(Flute, { foreignKey: 'flute_id', as: 'flute' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });
Mastercard.belongsTo(User, { foreignKey: 'created_by', as: 'createdBy' });
Mastercard.belongsTo(User, { foreignKey: 'updated_by', as: 'updatedBy' });

// FLUTE RELATIONS - PINDAHKAN KE SINI
Flute.belongsTo(TypeBox, { foreignKey: 'type_box_id', as: 'typeBox' });

// OPTIONAL DATA RELATIONS
Mastercard.hasMany(Layer, { foreignKey: 'nomc', as: 'layers' });
Mastercard.hasMany(Pad, { foreignKey: 'nomc', as: 'pads' });
Mastercard.hasMany(PartisiPanjang, { foreignKey: 'nomc', as: 'partisiPanjang' });
Mastercard.hasMany(PartisiLebar, { foreignKey: 'nomc', as: 'partisiLebar' });

// LAYER RELATIONS
Layer.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
Layer.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
Layer.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
Layer.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
Layer.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

// PAD RELATIONS
Pad.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
Pad.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
Pad.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
Pad.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
Pad.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

// PARTISI PANJANG RELATIONS
PartisiPanjang.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
PartisiPanjang.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
PartisiPanjang.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
PartisiPanjang.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
PartisiPanjang.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

// PARTISI LEBAR RELATIONS
PartisiLebar.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
PartisiLebar.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
PartisiLebar.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
PartisiLebar.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
PartisiLebar.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

// ✅ ORDER RELATIONS
Order.belongsTo(User, { foreignKey: 'created_by', as: 'creator'});
Order.belongsTo(Mastercard, { foreignKey: 'no_mc', as: 'mastercard' });
Mastercard.hasMany(Order, { foreignKey: 'no_mc', as: 'orders' });

console.log('✅ All model relations setup successfully');

module.exports = {
  sequelize,
  Mastercard,
  Customer,
  TypeBox,
  Flute,
  PaperSpec,
  Layer,
  Pad,
  PartisiPanjang,
  PartisiLebar,
  Order,
  User
};