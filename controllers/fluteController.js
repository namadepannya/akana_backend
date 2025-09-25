const Flute = require('../models/flute');
const TypeBox = require('../models/typeBox');
const { Op } = require('sequelize');

const sendResponse = (res, statusCode, success, message, data = null, error = null) => {
  res.status(statusCode).json({ success, message, data, error });
};

// Get all flutes with pagination & search
exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const offset = (page - 1) * limit;

    const where = {
      is_deleted: false,
    };

    // kalau ada keyword search, filter ke kolom kode_flute
    if (search) {
      where.kode_flute = { [Op.like]: `%${search}%` };
    }

    const { count, rows } = await Flute.findAndCountAll({
      where,
      include: [{ model: TypeBox, as: "typeBox" }],
      offset: parseInt(offset),
      limit: parseInt(limit),
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Flutes retrieved successfully",
      items: rows,               // isi data
      currentPage: parseInt(page),
      totalPages: Math.ceil(count / limit),
      totalItems: count,
    });
  } catch (error) {
    return sendResponse(res, 500, false, "Error retrieving flutes", null, error.message);
  }
};

// Get single flute by ID
exports.getById = async (req, res) => {
  try {
    const flute = await Flute.findOne({
      where: { id: req.params.id, is_deleted: false },
      include: [{ model: TypeBox, as: 'typeBox' }]
    });

    if (!flute) {
      return sendResponse(res, 404, false, 'Flute not found');
    }

    return sendResponse(res, 200, true, 'Flute retrieved successfully', flute);
  } catch (error) {
    return sendResponse(res, 500, false, 'Error retrieving flute', null, error.message);
  }
};

// Create new flute
exports.create = async (req, res) => {
  try {
    const {
      type_box_id, kode_flute, joint, plap,
      p1, l1, p2, l2, tinggi, created_by
    } = req.body;

    const newFlute = await Flute.create({
      type_box_id,
      kode_flute,
      joint,
      plap,
      p1,
      l1,
      p2,
      l2,
      tinggi,
      created_by
    });

    return sendResponse(res, 201, true, 'Flute created successfully', newFlute);
  } catch (error) {
    return sendResponse(res, 500, false, 'Error creating flute', null, error.message);
  }
};

// Update flute
exports.update = async (req, res) => {
  try {
    const {
      type_box_id, kode_flute, joint, plap,
      p1, l1, p2, l2, tinggi, updated_by
    } = req.body;

    const flute = await Flute.findOne({ where: { id: req.params.id, is_deleted: false } });

    if (!flute) {
      return sendResponse(res, 404, false, 'Flute not found');
    }

    await flute.update({
      type_box_id,
      kode_flute,
      joint,
      plap,
      p1,
      l1,
      p2,
      l2,
      tinggi,
      updated_by
    });

    return sendResponse(res, 200, true, 'Flute updated successfully', flute);
  } catch (error) {
    return sendResponse(res, 500, false, 'Error updating flute', null, error.message);
  }
};

// Soft delete flute
exports.delete = async (req, res) => {
  try {
    const flute = await Flute.findOne({ where: { id: req.params.id, is_deleted: false } });

    if (!flute) {
      return sendResponse(res, 404, false, 'Flute not found');
    }

    await flute.update({ is_deleted: true });

    return sendResponse(res, 200, true, 'Flute deleted successfully (soft delete)');
  } catch (error) {
    return sendResponse(res, 500, false, 'Error deleting flute', null, error.message);
  }
};
