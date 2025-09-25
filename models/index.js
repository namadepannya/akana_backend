const sequelize = require('../config/database');
const Customer = require('./customer');
const Flute = require('./flute');
const PaperSpec = require('./PaperSpec');
const TypeBox = require('./typeBox');

const Mastercard = require('./mastercard');
const Layer = require('./layer');
const Pad = require('./pad');
const PartisiPanjang = require('./partisiPanjang');
const PartisiLebar = require('./partisiLebar');

// ================== ASSOCIATIONS ==================
// Mastercard Relations
Mastercard.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
Mastercard.belongsTo(TypeBox, { foreignKey: 'type_box_id', as: 'typeBox' });
Mastercard.belongsTo(Flute, { foreignKey: 'flute_id', as: 'flute' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
Mastercard.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

Mastercard.hasMany(Layer, { foreignKey: 'nomc', as: 'layers' });
Mastercard.hasMany(Pad, { foreignKey: 'nomc', as: 'pads' });
Mastercard.hasMany(PartisiPanjang, { foreignKey: 'nomc', as: 'partisiPanjang' });
Mastercard.hasMany(PartisiLebar, { foreignKey: 'nomc', as: 'partisiLebar' });

// Layer Relations
Layer.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
Layer.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
Layer.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
Layer.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
Layer.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

// Pad Relations
Pad.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
Pad.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
Pad.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
Pad.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
Pad.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

// Partisi Panjang
PartisiPanjang.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
PartisiPanjang.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
PartisiPanjang.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
PartisiPanjang.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
PartisiPanjang.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

// Partisi Lebar
PartisiLebar.belongsTo(Mastercard, { foreignKey: 'nomc', as: 'mastercard' });
PartisiLebar.belongsTo(Flute, { foreignKey: 'flutes_id', as: 'flute' });
PartisiLebar.belongsTo(PaperSpec, { foreignKey: 'inner_paper_id', as: 'innerPaper' });
PartisiLebar.belongsTo(PaperSpec, { foreignKey: 'medium_paper_id', as: 'mediumPaper' });
PartisiLebar.belongsTo(PaperSpec, { foreignKey: 'outer_paper_id', as: 'outerPaper' });

module.exports = {
  sequelize,
  Customer,
  Flute,
  PaperSpec,
  TypeBox,
  Mastercard,
  Layer,
  Pad,
  PartisiPanjang,
  PartisiLebar,
};
