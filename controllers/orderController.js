// controllers/orderController.js
require('../models/index'); 
const User = require('../models/User');
const Order = require('../models/order');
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

// Helper function untuk generate NO_PO berikutnya
async function getNextNoPo() {
  try {
    const result = await Order.sequelize.query(
      "SELECT generate_no_po() as no_po",
      { type: Order.sequelize.QueryTypes.SELECT }
    );
    return result[0].no_po;
  } catch (error) {
    console.error('Error generating NO_PO:', error);
    throw new Error('Failed to generate NO_PO');
  }
}

// GET all orders WITH PAGINATION
exports.getAll = async (req, res) => {
  try {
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
        { no_po: { [Op.iLike]: `%${search}%` } },
        { no_mc: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Count total items
    const total = await Order.count({ where: whereClause });

    // Fetch orders with mastercard relations including optional data
    const orders = await Order.findAll({
      where: whereClause,
      include: [
            {
            model: User,
            as: 'creator',
            attributes: ['id', 'name', 'email', 'role']
          },
        { 
          model: Mastercard, 
          as: 'mastercard',
          include: [
            { model: Customer, as: 'customer' },
            { model: TypeBox, as: 'typeBox' },
            { model: Flute, as: 'flute' },
            { model: PaperSpec, as: 'innerPaper' },
            { model: PaperSpec, as: 'mediumPaper' },
            { model: PaperSpec, as: 'outerPaper' },
            { 
              model: Layer, 
              as: 'layers',
              required: false,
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
              required: false,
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
              required: false,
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
              required: false,
              include: [
                { model: Flute, as: 'flute' },
                { model: PaperSpec, as: 'innerPaper' },
                { model: PaperSpec, as: 'mediumPaper' },
                { model: PaperSpec, as: 'outerPaper' }
              ]
            }
          ]
        }
      ],
      limit,
      offset,
      order: [['no_po', 'DESC']] // Urutkan dari terbaru
    });

    res.json({
      items: orders,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });

  } catch (error) {
    console.error('Error retrieving orders:', error);
    res.status(500).json({ 
      message: 'Error retrieving orders', 
      error: error.message 
    });
  }
};

// GET single order by ID
exports.getById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, is_deleted: false },
      include: [
        {
            model: User,
            as: 'creator',
            attributes: ['id', 'name', 'email', 'role']
          },
        { 
          model: Mastercard, 
          as: 'mastercard',
          include: [
            { model: Customer, as: 'customer' },
            { model: TypeBox, as: 'typeBox' },
            { model: Flute, as: 'flute' },
            { model: PaperSpec, as: 'innerPaper' },
            { model: PaperSpec, as: 'mediumPaper' },
            { model: PaperSpec, as: 'outerPaper' },
            { 
              model: Layer, 
              as: 'layers',
              required: false,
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
              required: false,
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
              required: false,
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
              required: false,
              include: [
                { model: Flute, as: 'flute' },
                { model: PaperSpec, as: 'innerPaper' },
                { model: PaperSpec, as: 'mediumPaper' },
                { model: PaperSpec, as: 'outerPaper' }
              ]
            }
          ]
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error retrieving order:', error);
    res.status(500).json({ 
      message: 'Error retrieving order', 
      error: error.message 
    });
  }
};

// CREATE new order
exports.create = async (req, res) => {
  try {
    console.log("Received order data:", JSON.stringify(req.body, null, 2));
    
    // Generate NO_PO otomatis
    const no_po = await getNextNoPo();
    
    // Validasi mastercard exists
    const mastercard = await Mastercard.findOne({
      where: { nomc: req.body.no_mc, is_deleted: false }
    });

    if (!mastercard) {
      return res.status(404).json({ 
        message: 'Mastercard not found or has been deleted' 
      });
    }

      const orderData = {
        no_po,
        no_mc: req.body.no_mc,
        harga: parseFloat(req.body.harga) || 0,
        qty: parseInt(req.body.qty) || 0,
        created_by: req.user?.id || null  // ← TAMBAH INI
      };

    const newOrder = await Order.create(orderData);
    
    // Fetch dengan relasi untuk response
    const orderWithRelations = await Order.findOne({
      where: { id: newOrder.id },
      include: [
        { 
          model: Mastercard, 
          as: 'mastercard',
          include: [
            { model: Customer, as: 'customer' },
            { model: TypeBox, as: 'typeBox' },
            // { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'role']},
          ]
        }
      ]
    });

    res.status(201).json({
      message: 'Order created successfully',
      data: orderWithRelations
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ 
      message: 'Error creating order', 
      error: error.message,
      details: error.errors?.map(e => e.message) || []
    });
  }
};

// UPDATE DISABLED - Untuk mencegah manipulasi data order
// Order yang sudah dibuat tidak bisa diubah, hanya bisa dihapus (soft delete)

// DELETE order (soft delete)
exports.delete = async (req, res) => {
  try {
    const id = req.params.id;
    
    const order = await Order.findOne({
      where: { id, is_deleted: false }
    });

    if (!order) {
      return res.status(404).json({ 
        message: 'Order not found' 
      });
    }

    // Soft delete
    await order.update({ 
      is_deleted: true,
      updated_at: new Date()
    });

    res.json({ 
      message: 'Order deleted successfully',
      id 
    });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ 
      message: 'Error deleting order', 
      error: error.message 
    });
  }
};

// BONUS: Get next NO_PO (untuk preview di frontend)
exports.getNextNoPo = async (req, res) => {
  try {
    const nextNoPo = await getNextNoPo();
    res.json({ no_po: nextNoPo });
  } catch (error) {
    console.error('Error getting next NO_PO:', error);
    res.status(500).json({ 
      message: 'Error getting next NO_PO', 
      error: error.message 
    });
  }
};

// GET total count orders (untuk dashboard)
exports.getCount = async (req, res) => {
  try {
    const count = await Order.count({ 
      where: { is_deleted: false } 
    });
    res.json({ count });
  } catch (error) {
    console.error('Error getting orders count:', error);
    res.status(500).json({ 
      message: 'Error getting orders count', 
      error: error.message 
    });
  }
};

// Upload bukti penerimaan
exports.uploadBukti = async (req, res) => {
  try {
    const id = req.params.id;
    
    if (!req.file) {
      return res.status(400).json({ message: 'File tidak ditemukan' });
    }

    const order = await Order.findOne({
      where: { id, is_deleted: false }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update status dan path file
    await order.update({
      bukti_penerimaan: req.file.path,
      status: 'berhasil'
    });

    res.json({
      message: 'Bukti penerimaan berhasil diupload',
      data: order
    });
  } catch (error) {
    console.error('Error uploading bukti:', error);
    res.status(500).json({
      message: 'Error uploading bukti',
      error: error.message
    });
  }
};

// Get statistik order bulanan
exports.getMonthlyStats = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    
    const result = await Order.sequelize.query(`
      SELECT 
        EXTRACT(MONTH FROM created_at) as month,
        COUNT(*) as total_orders,
        SUM(harga * qty) as total_revenue
      FROM orders
      WHERE is_deleted = false 
        AND EXTRACT(YEAR FROM created_at) = :year
      GROUP BY month
      ORDER BY month
    `, {
      replacements: { year },
      type: Order.sequelize.QueryTypes.SELECT
    });

    // Fill missing months with 0
    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      total_orders: 0,
      total_revenue: 0
    }));

    result.forEach(row => {
      const monthIndex = parseInt(row.month) - 1;
      monthlyData[monthIndex] = {
        month: parseInt(row.month),
        total_orders: parseInt(row.total_orders),
        total_revenue: parseFloat(row.total_revenue)
      };
    });

    res.json({ year, data: monthlyData });
  } catch (error) {
    console.error('Error getting monthly stats:', error);
    res.status(500).json({ 
      message: 'Error getting monthly stats', 
      error: error.message 
    });
  }
};

// Get statistik order tahunan
exports.getYearlyStats = async (req, res) => {
  try {
    const result = await Order.sequelize.query(`
      SELECT 
        EXTRACT(YEAR FROM created_at) as year,
        COUNT(*) as total_orders,
        SUM(harga * qty) as total_revenue
      FROM orders
      WHERE is_deleted = false
      GROUP BY year
      ORDER BY year
    `, {
      type: Order.sequelize.QueryTypes.SELECT
    });

    const yearlyData = result.map(row => ({
      year: parseInt(row.year),
      total_orders: parseInt(row.total_orders),
      total_revenue: parseFloat(row.total_revenue)
    }));

    res.json({ data: yearlyData });
  } catch (error) {
    console.error('Error getting yearly stats:', error);
    res.status(500).json({ 
      message: 'Error getting yearly stats', 
      error: error.message 
    });
  }
};