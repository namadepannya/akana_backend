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
  console.log('=== CREATE USER STARTED ===');
  console.log('Request body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { name, email, password, role } = req.body;
    
    // Validasi input
    console.log('Validating input...');
    if (!name || !name.trim()) {
      console.log('Validation failed: Nama kosong');
      return res.status(400).json({ success: false, message: 'Nama harus diisi' });
    }
    if (!email || !email.trim()) {
      console.log('Validation failed: Email kosong');
      return res.status(400).json({ success: false, message: 'Email harus diisi' });
    }
    if (!password || !password.trim()) {
      console.log('Validation failed: Password kosong');
      return res.status(400).json({ success: false, message: 'Password harus diisi' });
    }
    if (password.length < 6) {
      console.log('Validation failed: Password terlalu pendek');
      return res.status(400).json({ success: false, message: 'Password minimal 6 karakter' });
    }

    // Cek email sudah ada atau belum
    console.log('Checking email existence...');
    const exists = await User.findOne({ where: { email: email.trim() } });
    if (exists) {
      console.log('Validation failed: Email sudah terdaftar');
      return res.status(400).json({ success: false, message: 'Email sudah terdaftar' });
    }

    // Hash password
    console.log('Hashing password...');
    let bcrypt;
    try {
      bcrypt = require('bcryptjs');
    } catch (e) {
      console.error('FATAL: bcryptjs not installed!', e);
      return res.status(500).json({ 
        success: false, 
        message: 'Server configuration error: bcryptjs not installed' 
      });
    }
    
    const hashed = await bcrypt.hash(password, 10);
    console.log('Password hashed successfully');

    // Prepare data
    const userData = { 
      name: name.trim(), 
      email: email.trim(), 
      password: hashed, 
      role: role || 'user' 
    };
    
    console.log('Creating user with data:', {
      ...userData,
      password: '[HIDDEN]'
    });

    // Buat user baru
    const user = await User.create(userData);
    console.log('User created successfully with ID:', user.id);

    return res.status(201).json({ 
      success: true, 
      message: 'User berhasil ditambahkan',
      data: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (err) {
    console.error('=== CREATE USER ERROR ===');
    console.error('Error name:', err.name);
    console.error('Error message:', err.message);
    console.error('Error stack:', err.stack);
    
    // Check for specific error types
    if (err.name === 'SequelizeValidationError') {
      console.error('Validation errors:', err.errors);
      return res.status(400).json({ 
        success: false, 
        message: 'Validation error: ' + err.errors.map(e => e.message).join(', ')
      });
    }
    
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        success: false, 
        message: 'Email sudah terdaftar di database'
      });
    }
    
    if (err.name === 'SequelizeDatabaseError') {
      console.error('Database error details:', err.parent);
      return res.status(500).json({ 
        success: false, 
        message: 'Database error: ' + err.message
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Server error saat membuat user', 
      error: err.message,
      errorType: err.name
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, email, password, role } = req.body;
    
    // Validasi input
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Nama harus diisi' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email harus diisi' });
    }

    // Cek apakah user ada
    const existingUser = await User.findByPk(id);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    // Cek email sudah digunakan user lain atau belum
    if (email.trim() !== existingUser.email) {
      const emailExists = await User.findOne({ where: { email: email.trim() } });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email sudah digunakan user lain' });
      }
    }

    // Siapkan payload update
    const payload = {
      name: name.trim(),
      email: email.trim(),
      role: role || existingUser.role
    };

    // Jika password diisi, hash dan tambahkan ke payload
    if (password && password.trim()) {
      if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password minimal 6 karakter' });
      }
      const bcrypt = require('bcryptjs');
      payload.password = await bcrypt.hash(password, 10);
    }

    // Update user
    await User.update(payload, { where: { id } });
    const updated = await User.findByPk(id, { attributes: ['id', 'name', 'email', 'role', 'last_active'] });
    
    console.log('User updated successfully:', id);

    return res.json({ 
      success: true, 
      message: 'User berhasil diupdate',
      data: updated 
    });
  } catch (err) {
    console.error('updateUser error', err);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error saat update user', 
      error: err.message 
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    
    // Cek apakah user ada
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    // soft delete: set is_deleted true
    await User.update({ is_deleted: true }, { where: { id } });
    
    console.log('User deleted successfully:', id);

    return res.json({ 
      success: true, 
      message: 'User berhasil dihapus' 
    });
  } catch (err) {
    console.error('deleteUser error', err);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error saat hapus user', 
      error: err.message 
    });
  }
};

// profile: return req.user info (requires auth middleware upstream)
exports.getProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    const user = await User.findByPk(req.user.id, { 
      attributes: ['id', 'name', 'email', 'role', 'last_active'] 
    });
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }
    
    const online = user.last_active ? 
      (Date.now() - new Date(user.last_active).getTime()) <= (DEFAULT_ONLINE_SECONDS * 1000) : 
      false;
    
    return res.json({ 
      success: true, 
      data: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role, 
        last_active: user.last_active, 
        online 
      } 
    });
  } catch (err) {
    console.error('getProfile error', err);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: err.message 
    });
  }
};

// admin page demo
exports.getAdminPage = (req, res) => {
  return res.json({ success: true, message: 'Welcome admin' });
};