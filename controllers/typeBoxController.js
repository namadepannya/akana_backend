const TypeBox = require('../models/typeBox');
const { Op } = require('sequelize');



// Helper untuk response standar
const sendResponse = (res, statusCode, status, message, data = null, pagination = null) => {
  const response = { status, message };

  if (pagination) {
    response.pagination = pagination;
  }

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};


// GET all type boxes
exports.getAll = async (req, res) => {
  try {
    let { page = 1, limit = 10, search = '' } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

    const offset = (page - 1) * limit;

    var whereClause = { is_deleted: false };

   if (search) {
  console.log(`Searching for: ${search}`);
  whereClause = {
    [Op.or]: [
      { code: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } }
    ]
  };
}

    const { count, rows } = await TypeBox.findAndCountAll({
      where: whereClause,
      order: [['id', 'ASC']],
      limit,
      offset,
    });

    sendResponse(res, 200, 'success', 'Type boxes fetched successfully', rows, {
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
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
