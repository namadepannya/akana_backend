const TypeBox = require('../models/typeBox');

// Helper untuk response standar
const sendResponse = (res, statusCode, status, message, data = null) => {
  return res.status(statusCode).json({ status, message, data });
};

// GET all type boxes
exports.getAll = async (req, res) => {
  try {
    const typeBoxes = await TypeBox.findAll({
      where: { is_deleted: false },
      order: [['id', 'ASC']]
    });
    sendResponse(res, 200, 'success', 'Type boxes fetched successfully', typeBoxes);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, 'error', 'Failed to fetch type boxes');
  }
};

// GET single type box by id
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const typeBox = await TypeBox.findOne({ where: { id, is_deleted: false } });
    if (!typeBox) {
      return sendResponse(res, 404, 'error', 'TypeBox not found');
    }
    sendResponse(res, 200, 'success', 'TypeBox fetched successfully', typeBox);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, 'error', 'Failed to fetch type box');
  }
};

// CREATE new type box
exports.create = async (req, res) => {
  try {
    const { code, description } = req.body;
    const newTypeBox = await TypeBox.create({ code, description });
    sendResponse(res, 201, 'success', 'TypeBox created successfully', newTypeBox);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, 'error', 'Failed to create type box');
  }
};

// UPDATE type box
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { code, description } = req.body;

    const typeBox = await TypeBox.findOne({ where: { id, is_deleted: false } });
    if (!typeBox) {
      return sendResponse(res, 404, 'error', 'TypeBox not found');
    }

    await typeBox.update({ code, description });
    sendResponse(res, 200, 'success', 'TypeBox updated successfully', typeBox);
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, 'error', 'Failed to update type box');
  }
};

// DELETE type box (soft delete)
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const typeBox = await TypeBox.findOne({ where: { id, is_deleted: false } });
    if (!typeBox) {
      return sendResponse(res, 404, 'error', 'TypeBox not found');
    }

    await typeBox.update({ is_deleted: true });
    sendResponse(res, 200, 'success', 'TypeBox deleted successfully');
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, 'error', 'Failed to delete type box');
  }
};
