const Customer = require('../models/customer');

// Get all customers
exports.getAll = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      where: { is_deleted: false }
    });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving customers', error });
  }
};

// Get customer by ID
exports.getById = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      where: { id: req.params.id, is_deleted: false }
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving customer', error });
  }
};

// Create new customer
exports.create = async (req, res) => {
  try {
    const { name, phone, email, address, npwp, created_by } = req.body;

    const newCustomer = await Customer.create({
      name,
      phone,
      email,
      address,
      npwp,
      created_by
    });

    res.status(201).json(newCustomer);
  } catch (error) {
    res.status(500).json({ message: 'Error creating customer', error });
  }
};

// Update customer
exports.update = async (req, res) => {
  try {
    const { name, phone, email, address, npwp, updated_by } = req.body;

    const customer = await Customer.findOne({ where: { id: req.params.id, is_deleted: false } });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    await customer.update({
      name,
      phone,
      email,
      address,
      npwp,
      updated_by
    });

    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: 'Error updating customer', error });
  }
};

// Soft delete customer
exports.delete = async (req, res) => {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, is_deleted: false } });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    await customer.update({ is_deleted: true });

    res.json({ message: 'Customer deleted successfully (soft delete)' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting customer', error });
  }
};
