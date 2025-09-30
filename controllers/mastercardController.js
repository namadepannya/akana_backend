require('../models/index'); 
const Mastercard = require('../models/mastercard');
const Customer = require('../models/customer');
const TypeBox = require('../models/typeBox');
const Flute = require('../models/flute');
const PaperSpec = require('../models/PaperSpec');
const Layer = require('../models/layer');
const Pad = require('../models/pad');
const PartisiPanjang = require('../models/partisiPanjang');
const PartisiLebar = require('../models/partisiLebar');
const { Op } = require('sequelize');

// GET all mastercards WITH PAGINATION
exports.getAll = async (req, res) => {
  try {
    // Ambil query parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    // Setup where clause untuk search
    const whereClause = {
      is_deleted: false
    };

    if (search) {
      whereClause[Op.or] = [
        { nomc: { [Op.iLike]: `%${search}%` } },
        { nama_barang: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Count total items
    const total = await Mastercard.count({ where: whereClause });

    // Fetch mastercards with includes
    const mastercards = await Mastercard.findAll({
      where: whereClause,
      include: [
        { model: Customer, as: 'customer' },
        { model: TypeBox, as: 'typeBox' },
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' },
        // Include data opsional - tanpa specify attributes biar aman
        { 
          model: Layer, 
          as: 'layers',
          required: false
        },
        { 
          model: Pad, 
          as: 'pads',
          required: false
        },
        { 
          model: PartisiPanjang, 
          as: 'partisiPanjang',
          required: false
        },
        { 
          model: PartisiLebar, 
          as: 'partisiLebar',
          required: false
        }
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });

    // Return dengan format pagination
    res.json({
      items: mastercards,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });

  } catch (error) {
    console.error('Error retrieving mastercards:', error);
    res.status(500).json({ 
      message: 'Error retrieving mastercards', 
      error: error.message 
    });
  }
};

// GET single mastercard by PK (nomc)
exports.getByNomc = async (req, res) => {
  try {
    const mastercard = await Mastercard.findOne({
      where: { nomc: req.params.nomc, is_deleted: false },
      include: [
        { model: Customer, as: 'customer' },
        { model: TypeBox, as: 'typeBox' },
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' },
        // Tambahkan data opsional dengan detail lengkap
        { 
          model: Layer, 
          as: 'layers', 
          include: [
            { model: Flute, as: 'flute' },
            { model: PaperSpec, as: 'innerPaper' },
            { model: PaperSpec, as: 'mediumPaper' },
            { model: PaperSpec, as: 'outerPaper' }
          ]
        },
        { 
          model: Pad, 
          as: 'pads', 
          include: [
            { model: Flute, as: 'flute' },
            { model: PaperSpec, as: 'innerPaper' },
            { model: PaperSpec, as: 'mediumPaper' },
            { model: PaperSpec, as: 'outerPaper' }
          ]
        },
        { 
          model: PartisiPanjang, 
          as: 'partisiPanjang', 
          include: [
            { model: Flute, as: 'flute' },
            { model: PaperSpec, as: 'innerPaper' },
            { model: PaperSpec, as: 'mediumPaper' },
            { model: PaperSpec, as: 'outerPaper' }
          ]
        },
        { 
          model: PartisiLebar, 
          as: 'partisiLebar', 
          include: [
            { model: Flute, as: 'flute' },
            { model: PaperSpec, as: 'innerPaper' },
            { model: PaperSpec, as: 'mediumPaper' },
            { model: PaperSpec, as: 'outerPaper' }
          ]
        }
      ]
    });

    if (!mastercard) {
      return res.status(404).json({ message: 'Mastercard not found' });
    }

    res.json(mastercard);
  } catch (error) {
    console.error('Error retrieving mastercard:', error);
    res.status(500).json({ 
      message: 'Error retrieving mastercard', 
      error: error.message 
    });
  }
};

// CREATE new mastercard
exports.create = async (req, res) => {
  try {
    console.log("Received data:", JSON.stringify(req.body, null, 2));
    
    // Pastikan colors_count sesuai dengan jumlah warna yang diisi
    const colors = [];
    if (req.body.warna_1) colors.push(req.body.warna_1);
    if (req.body.warna_2) colors.push(req.body.warna_2);
    if (req.body.warna_3) colors.push(req.body.warna_3);
    if (req.body.warna_4) colors.push(req.body.warna_4);
    
    const mastercardData = {
      ...req.body,
      colors_count: colors.length,
      colors: colors.length > 0 ? colors : null
    };

    const newMastercard = await Mastercard.create(mastercardData);
    
    // Fetch dengan relasi untuk response
    const mastercardWithRelations = await Mastercard.findOne({
      where: { nomc: newMastercard.nomc },
      include: [
        { model: Customer, as: 'customer' },
        { model: TypeBox, as: 'typeBox' },
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ]
    });

    res.status(201).json({
      message: 'Mastercard created successfully',
      data: mastercardWithRelations
    });
  } catch (error) {
    console.error("Error creating mastercard:", error);
    res.status(500).json({ 
      message: 'Error creating mastercard', 
      error: error.message,
      details: error.errors?.map(e => e.message) || []
    });
  }
};

// UPDATE mastercard by PK (nomc)
exports.update = async (req, res) => {
  try {
    const mastercard = await Mastercard.findOne({
      where: { nomc: req.params.nomc, is_deleted: false }
    });

    if (!mastercard) {
      return res.status(404).json({ message: 'Mastercard not found' });
    }

    // Kalau sudah terkunci, tidak bisa update
    if (mastercard.is_lock) {
      return res.status(403).json({ 
        message: 'This mastercard is locked and cannot be updated' 
      });
    }

    // Update colors_count jika ada perubahan warna
    const colors = [];
    if (req.body.warna_1) colors.push(req.body.warna_1);
    if (req.body.warna_2) colors.push(req.body.warna_2);
    if (req.body.warna_3) colors.push(req.body.warna_3);
    if (req.body.warna_4) colors.push(req.body.warna_4);

    const updateData = {
      ...req.body,
      colors_count: colors.length,
      colors: colors.length > 0 ? colors : null
    };

    await mastercard.update(updateData);

    // Fetch dengan relasi untuk response
    const updatedMastercard = await Mastercard.findOne({
      where: { nomc: req.params.nomc },
      include: [
        { model: Customer, as: 'customer' },
        { model: TypeBox, as: 'typeBox' },
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ]
    });

    res.json({
      message: 'Mastercard updated successfully',
      data: updatedMastercard
    });
  } catch (error) {
    console.error('Error updating mastercard:', error);
    res.status(500).json({ 
      message: 'Error updating mastercard', 
      error: error.message 
    });
  }
};

// CLONE mastercard
exports.clone = async (req, res) => {
  const t = await Mastercard.sequelize.transaction();
  try {
    const original = await Mastercard.findOne({
      where: { nomc: req.params.nomc, is_deleted: false },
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
    delete originalData.nomc;
    delete originalData.created_at;
    delete originalData.updated_at;
    delete originalData.updated_by;

    // Data baru hasil clone
    const clonedData = {
      ...originalData,
      ...req.body,
      is_lock: false,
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
    console.error('Error cloning mastercard:', error);
    res.status(500).json({ 
      message: 'Error cloning mastercard', 
      error: error.message 
    });
  }
};