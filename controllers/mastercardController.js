require('../models/index'); 
const Mastercard = require('../models/mastercard');
const User = require('../models/User'); 
const Customer = require('../models/customer');
const TypeBox = require('../models/typeBox');
const Flute = require('../models/flute');
const PaperSpec = require('../models/PaperSpec');
const Layer = require('../models/layer');
const Pad = require('../models/pad');
const PartisiPanjang = require('../models/partisiPanjang');
const PartisiLebar = require('../models/partisiLebar');
const { Op } = require('sequelize');

// ✅ TAMBAHAN: Helper function untuk generate NoMC berikutnya
async function getNextNomc() {
  try {
    // Query untuk generate NoMC menggunakan function PostgreSQL
    const result = await Mastercard.sequelize.query(
      "SELECT generate_nomc() as nomc",
      { type: Mastercard.sequelize.QueryTypes.SELECT }
    );
    return result[0].nomc;
  } catch (error) {
    console.error('Error generating NoMC:', error);
    throw new Error('Failed to generate NoMC');
  }
}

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
            {
          model: User,
          as: 'createdBy',
          attributes: ['id', 'name', 'email', 'role']
        },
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
      order: [['nomc', 'ASC']] // ✅ PERUBAHAN: Sort by NoMC ascending (PS-0001, PS-0002, ...)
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
    
    // ✅ PERUBAHAN: Generate NoMC otomatis
    const nomc = await getNextNomc();
    
    // Pastikan colors_count sesuai dengan jumlah warna yang diisi
    const colors = [];
    if (req.body.warna_1) colors.push(req.body.warna_1);
    if (req.body.warna_2) colors.push(req.body.warna_2);
    if (req.body.warna_3) colors.push(req.body.warna_3);
    if (req.body.warna_4) colors.push(req.body.warna_4);
    
    const mastercardData = {
      nomc, // ✅ PERUBAHAN: Gunakan NoMC yang di-generate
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

// ✅ TAMBAHAN: Endpoint untuk get next NoMC
exports.getNextNomc = async (req, res) => {
  try {
    const nextNomc = await getNextNomc();
    res.json({ nomc: nextNomc });
  } catch (error) {
    console.error('Error getting next NoMC:', error);
    res.status(500).json({ 
      message: 'Error getting next NoMC', 
      error: error.message 
    });
  }
};
exports.clone = async (req, res) => {
  const t = await Mastercard.sequelize.transaction();
  try {
    const originalNomc = req.params.nomc;
    
    // ✅ PERUBAHAN: Generate NoMC baru otomatis
    const newNomc = await getNextNomc();

    // Find original mastercard
    const original = await Mastercard.findOne({
      where: { nomc: originalNomc, is_deleted: false },
      transaction: t
    });

    if (!original) {
      await t.rollback();
      return res.status(404).json({ message: 'Original mastercard not found' });
    }

    // Lock original
    await original.update({ is_lock: true }, { transaction: t });

    // Prepare mastercard data
    const mastercardData = req.body.mastercard || {};
    const colors = [];
    if (mastercardData.warna_1) colors.push(mastercardData.warna_1);
    if (mastercardData.warna_2) colors.push(mastercardData.warna_2);
    if (mastercardData.warna_3) colors.push(mastercardData.warna_3);
    if (mastercardData.warna_4) colors.push(mastercardData.warna_4);

    // Create cloned mastercard with auto-generated NoMC
    const clonedMastercard = await Mastercard.create({
      nomc: newNomc, // ✅ PERUBAHAN: Gunakan NoMC yang di-generate
      customer_id: mastercardData.customer_id,
      nama_barang: mastercardData.nama_barang,
      type_box_id: mastercardData.type_box_id || null,
      panjang: mastercardData.panjang || 0,
      lebar: mastercardData.lebar || 0,
      tinggi: mastercardData.tinggi || 0,
      flute_id: mastercardData.flute_id || null,
      inner_paper_id: mastercardData.inner_paper_id || null,
      medium_paper_id: mastercardData.medium_paper_id || null,
      outer_paper_id: mastercardData.outer_paper_id || null,
      colors_count: colors.length,
      colors: colors.length > 0 ? colors : null,
      joint_type: mastercardData.joint_type || null,
      pcs_per_ikat: mastercardData.pcs_per_ikat || 0,
      type_packing: mastercardData.type_packing || null,
      warna_1: mastercardData.warna_1 || null,
      warna_2: mastercardData.warna_2 || null,
      warna_3: mastercardData.warna_3 || null,
      warna_4: mastercardData.warna_4 || null,
      is_lock: false,
      created_by: req.body.created_by || original.created_by
    }, { transaction: t });

    // Copy optional data dengan nomc baru
    // Create Layers
    if (req.body.layers && req.body.layers.length > 0) {
      const layersData = req.body.layers.map(layer => ({
        nomc: newNomc, // ✅ PERUBAHAN: Gunakan newNomc
        ukuran: layer.ukuran,
        qty: layer.qty,
        flutes_id: layer.flutes_id || null,
        inner_paper_id: layer.inner_paper_id || null,
        medium_paper_id: layer.medium_paper_id || null,
        outer_paper_id: layer.outer_paper_id || null
      }));
      await Layer.bulkCreate(layersData, { transaction: t });
    }

    // Create Pads
    if (req.body.pads && req.body.pads.length > 0) {
      const padsData = req.body.pads.map(pad => ({
        nomc: newNomc,
        ukuran: pad.ukuran,
        qty: pad.qty,
        flutes_id: pad.flutes_id || null,
        inner_paper_id: pad.inner_paper_id || null,
        medium_paper_id: pad.medium_paper_id || null,
        outer_paper_id: pad.outer_paper_id || null
      }));
      await Pad.bulkCreate(padsData, { transaction: t });
    }

    // Create Partisi Panjang
    if (req.body.partisiPanjang && req.body.partisiPanjang.length > 0) {
      const partisiPanjangData = req.body.partisiPanjang.map(partisi => ({
        nomc: newNomc,
        ukuran: partisi.ukuran,
        qty: partisi.qty,
        jumlah_lubang: partisi.jumlah_lubang || null,
        flutes_id: partisi.flutes_id || null,
        inner_paper_id: partisi.inner_paper_id || null,
        medium_paper_id: partisi.medium_paper_id || null,
        outer_paper_id: partisi.outer_paper_id || null
      }));
      await PartisiPanjang.bulkCreate(partisiPanjangData, { transaction: t });
    }

    // Create Partisi Lebar
    if (req.body.partisiLebar && req.body.partisiLebar.length > 0) {
      const partisiLebarData = req.body.partisiLebar.map(partisi => ({
        nomc: newNomc,
        ukuran: partisi.ukuran,
        qty: partisi.qty,
        jumlah_lubang: partisi.jumlah_lubang || null,
        flutes_id: partisi.flutes_id || null,
        inner_paper_id: partisi.inner_paper_id || null,
        medium_paper_id: partisi.medium_paper_id || null,
        outer_paper_id: partisi.outer_paper_id || null
      }));
      await PartisiLebar.bulkCreate(partisiLebarData, { transaction: t });
    }

    await t.commit();

    res.status(201).json({
      message: 'Mastercard cloned successfully. Original locked.',
      original_nomc: originalNomc,
      cloned_nomc: newNomc, // ✅ Return NoMC yang di-generate
      data: clonedMastercard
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

// DELETE mastercard (soft delete)
exports.delete = async (req, res) => {
  try {
    const nomc = req.params.nomc;
    
    const mastercard = await Mastercard.findOne({
      where: { nomc, is_deleted: false }
    });

    if (!mastercard) {
      return res.status(404).json({ 
        message: 'Mastercard not found' 
      });
    }

    // Soft delete
    await mastercard.update({ 
      is_deleted: true,
      updated_by: req.user?.id || null
    });

    res.json({ 
      message: 'Mastercard deleted successfully',
      nomc 
    });
  } catch (error) {
    console.error('Error deleting mastercard:', error);
    res.status(500).json({ 
      message: 'Error deleting mastercard', 
      error: error.message 
    });
  }
};

// GET total count mastercards (untuk dashboard)
exports.getCount = async (req, res) => {
  try {
    const count = await Mastercard.count({ 
      where: { is_deleted: false } 
    });
    res.json({ count });
  } catch (error) {
    console.error('Error getting mastercards count:', error);
    res.status(500).json({ 
      message: 'Error getting mastercards count', 
      error: error.message 
    });
  }
};