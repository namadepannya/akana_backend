// controllers/costumerController.js
const Customer = require('../models/customer');
const { Op } = require('sequelize');

// helper standar response
const sendResponse = (res, statusCode, status, message, data = null, pagination = null) => {
  const response = { status, message };
  if (pagination) response.pagination = pagination;
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

// GET all customers (search + pagination)
exports.getAll = async (req, res) => {
  try {
    let { page = 1, limit = 10, search = '' } = req.query;
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;

    // safety
    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 200) limit = 200; // hard cap to avoid abuse

    const offset = (page - 1) * limit;

    // base where
    let whereClause = { is_deleted: false };

    if (search && search.toString().trim() !== '') {
      const q = `%${search}%`;
      whereClause = {
        is_deleted: false,
        [Op.or]: [
          { name: { [Op.like]: q } },
          { phone: { [Op.like]: q } },
          { email: { [Op.like]: q } },
          { address: { [Op.like]: q } }
        ]
      };
    }

    const { count, rows } = await Customer.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['id', 'DESC']]
    });

    const totalPages = Math.max(1, Math.ceil(count / limit));

    return sendResponse(res, 200, 'success', 'Customers retrieved', rows, {
      page,
      limit,
      totalItems: count,
      totalPages
    });
  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, 'error', 'Error retrieving customers', null);
  }
};

// GET single customer by id
exports.getById = async (req, res) => {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, is_deleted: false } });
    if (!customer) return sendResponse(res, 404, 'error', 'Customer not found', null);
    return sendResponse(res, 200, 'success', 'Customer retrieved', customer);
  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, 'error', 'Error retrieving customer', null);
  }
};

// CREATE new customer
exports.create = async (req, res) => {
  try {
    const payload = {
      name: req.body.name,
      phone: req.body.phone || null,
      email: req.body.email || null,
      address: req.body.address || null,
      npwp: req.body.npwp || null,
      created_by: req.user ? req.user.id : null
    };
    const created = await Customer.create(payload);
    return sendResponse(res, 201, 'success', 'Customer created', created);
  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, 'error', 'Error creating customer', null);
  }
};

// UPDATE customer
exports.update = async (req, res) => {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, is_deleted: false } });
    if (!customer) return sendResponse(res, 404, 'error', 'Customer not found', null);

    const updates = {
      name: req.body.name ?? customer.name,
      phone: req.body.phone ?? customer.phone,
      email: req.body.email ?? customer.email,
      address: req.body.address ?? customer.address,
      npwp: req.body.npwp ?? customer.npwp,
      updated_by: req.user ? req.user.id : null
    };

    await customer.update(updates);
    return sendResponse(res, 200, 'success', 'Customer updated', customer);
  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, 'error', 'Error updating customer', null);
  }
};

// DELETE (soft) customer
exports.delete = async (req, res) => {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, is_deleted: false } });
    if (!customer) return sendResponse(res, 404, 'error', 'Customer not found', null);

    await customer.update({ is_deleted: true });
    return sendResponse(res, 200, 'success', 'Customer deleted (soft)', null);
  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, 'error', 'Error deleting customer', null);
  }
};
