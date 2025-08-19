const Mastercard = require('../models/mastercard');
const Customer = require('../models/customer');
const TypeBox = require('../models/typeBox');
const Flute = require('../models/flute');
const PaperSpec = require('../models/PaperSpec');

// GET all mastercards
exports.getAll = async (req, res) => {
  try {
    const mastercards = await Mastercard.findAll({
      where: { is_deleted: false },
      include: [
        { model: Customer, as: 'customer' },
        { model: TypeBox, as: 'typeBox' },
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ]
    });
    res.json(mastercards);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving mastercards', error });
  }
};

// GET single mastercard by ID
exports.getById = async (req, res) => {
  try {
    const mastercard = await Mastercard.findOne({
      where: { id: req.params.id, is_deleted: false },
      include: [
        { model: Customer, as: 'customer' },
        { model: TypeBox, as: 'typeBox' },
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ]
    });

    if (!mastercard) {
      return res.status(404).json({ message: 'Mastercard not found' });
    }

    res.json(mastercard);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving mastercard', error });
  }
};

// CREATE new mastercard
exports.create = async (req, res) => {
  try {
    const {
      nomc, customer_id, nama_barang, 
      panjang, lebar, tinggi, flute_id,
      inner_paper_id, medium_paper_id, outer_paper_id,
      colors_count, colors, joint_type,
      pcs_per_ikat, type_packing, created_by
    } = req.body;

    const newMastercard = await Mastercard.create({
      nomc,
      customer_id,
      nama_barang,
      panjang,
      lebar,
      tinggi,
      flute_id,
      inner_paper_id,
      medium_paper_id,
      outer_paper_id,
      colors_count,
      colors,
      joint_type,
      pcs_per_ikat,
      type_packing,
      created_by
    });

    res.status(201).json(newMastercard);
  } catch (error) {
    res.status(500).json({ message: 'Error creating mastercard', error });
  }
};

// UPDATE mastercard
exports.update = async (req, res) => {
  try {
    const {
      nomc, customer_id, nama_barang, 
      panjang, lebar, tinggi, flute_id,
      inner_paper_id, medium_paper_id, outer_paper_id,
      colors_count, colors, joint_type,
      pcs_per_ikat, type_packing, updated_by
    } = req.body;

    const mastercard = await Mastercard.findOne({
      where: { id: req.params.id, is_deleted: false }
    });

    if (!mastercard) {
      return res.status(404).json({ message: 'Mastercard not found' });
    }

    // Kalau sudah terkunci, tidak bisa update
    if (mastercard.is_lock) {
      return res.status(403).json({ message: 'This mastercard is locked and cannot be updated' });
    }

    await mastercard.update({
      nomc,
      customer_id,
      nama_barang,
      panjang,
      lebar,
      tinggi,
      flute_id,
      inner_paper_id,
      medium_paper_id,
      outer_paper_id,
      colors_count,
      colors,
      joint_type,
      pcs_per_ikat,
      type_packing,
      updated_by
    });

    res.json(mastercard);
  } catch (error) {
    res.status(500).json({ message: 'Error updating mastercard', error });
  }
};

// CLONE mastercard
exports.clone = async (req, res) => {
  const t = await Mastercard.sequelize.transaction();
  try {
    const original = await Mastercard.findOne({
      where: { id: req.params.id, is_deleted: false },
      transaction: t
    });

    if (!original) {
      await t.rollback();
      return res.status(404).json({ message: 'Mastercard not found' });
    }

    // Lock original
    await original.update({ is_lock: true }, { transaction: t });

    // Convert ke plain object
    let originalData = original.toJSON();
    delete originalData.id;
    delete originalData.created_at;
    delete originalData.updated_at;
    delete originalData.updated_by;

    // Data baru hasil clone (boleh override beberapa field dari body)
    const clonedData = {
      ...originalData,
      ...req.body,
      is_lock: false,  // hasil clone default masih bisa diubah
      created_by: req.body.created_by || originalData.created_by
    };

    const cloned = await Mastercard.create(clonedData, { transaction: t });

    await t.commit();
    res.status(201).json({
      message: 'Mastercard cloned successfully. Original locked.',
      original_locked: original,
      cloned
    });

  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: 'Error cloning mastercard', error });
  }
};

