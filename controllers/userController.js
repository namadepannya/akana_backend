// controllers/userController.js
const User = require('../models/User');
const { Op } = require('sequelize');

const DEFAULT_LIMIT = 10;
const DEFAULT_ONLINE_SECONDS = 60; // threshold online (detik)

exports.getUsers = async (req, res) => {
  try {
    // menerima page, limit, search (frontend Anda mengirim 'search')
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || DEFAULT_LIMIT;
    const search = req.query.search || req.query.q || '';
    const onlineTimeoutSeconds = parseInt(req.query.onlineTimeoutSeconds || '', 10) || DEFAULT_ONLINE_SECONDS;

    const where = { is_deleted: false };
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { id: isNaN(Number(search)) ? undefined : Number(search) } // jika numeric, coba cocokkan id
      ].filter(Boolean);
    }

    const offset = (page - 1) * limit;

    // ambil total count
    const totalItems = await User.count({ where });

    // ambil data
    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'role', 'last_active'],
      order: [['id', 'ASC']],
      offset,
      limit
    });

    // hitung online berdasarkan last_active
    const now = Date.now();
    const thresholdMs = (onlineTimeoutSeconds || DEFAULT_ONLINE_SECONDS) * 1000;

    const mapped = users.map(u => {
      const last = u.last_active ? new Date(u.last_active).getTime() : null;
      const online = last ? (now - last) <= thresholdMs : false;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        last_active: u.last_active,
        online
      };
    });

    const totalPages = Math.max(1, Math.ceil(totalItems / limit));

    return res.json({
      success: true,
      data: mapped,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        limit
      }
    });
  } catch (err) {
    console.error('getUsers error', err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findByPk(id, { attributes: ['id', 'name', 'email', 'role', 'last_active'] });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // compute online with same threshold default
    const online = user.last_active ? (Date.now() - new Date(user.last_active).getTime()) <= (DEFAULT_ONLINE_SECONDS * 1000) : false;

    return res.json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role, last_active: user.last_active, online } });
  } catch (err) {
    console.error('getUserById error', err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    // password hashing harus ada di real project (sama seperti authController.register). 
    // For simplicity - reuse bcrypt here:
    const bcrypt = require('bcryptjs');
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ success: false, message: 'Email already exists' });

    const hashed = password ? await bcrypt.hash(password, 10) : null;

    const user = await User.create({ name, email, password: hashed, role: role || 'user' });
    return res.status(201).json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('createUser error', err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    const payload = { ...req.body };
    if (payload.password) {
      const bcrypt = require('bcryptjs');
      payload.password = await bcrypt.hash(payload.password, 10);
    } else {
      delete payload.password;
    }
    await User.update(payload, { where: { id } });
    const updated = await User.findByPk(id, { attributes: ['id', 'name', 'email', 'role', 'last_active'] });
    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error('updateUser error', err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    // soft delete: set is_deleted true
    await User.update({ is_deleted: true }, { where: { id } });
    return res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    console.error('deleteUser error', err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// profile: return req.user info (requires auth middleware upstream)
exports.getProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.id) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const user = await User.findByPk(req.user.id, { attributes: ['id', 'name', 'email', 'role', 'last_active'] });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const online = user.last_active ? (Date.now() - new Date(user.last_active).getTime()) <= (DEFAULT_ONLINE_SECONDS * 1000) : false;
    return res.json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role, last_active: user.last_active, online } });
  } catch (err) {
    console.error('getProfile error', err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// admin page demo
exports.getAdminPage = (req, res) => {
  return res.json({ success: true, message: 'Welcome admin' });
};
