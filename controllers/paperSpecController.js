const PaperSpec = require('../models/PaperSpec');

// Get all paper specs
exports.getAll = async (req, res) => {
  try {
    const specs = await PaperSpec.findAll({
      where: { is_deleted: false }
    });
    res.json(specs);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving paper specs', error });
  }
};

// Get single paper spec by ID
exports.getById = async (req, res) => {
  try {
    const spec = await PaperSpec.findOne({
      where: { id: req.params.id, is_deleted: false }
    });

    if (!spec) {
      return res.status(404).json({ message: 'Paper spec not found' });
    }

    res.json(spec);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving paper spec', error });
  }
};

// Create new paper spec
exports.create = async (req, res) => {
  try {
    const { code, paper_type, thickness } = req.body;

    const newSpec = await PaperSpec.create({
      code,
      paper_type,
      thickness
    });

    res.status(201).json(newSpec);
  } catch (error) {
    res.status(500).json({ message: 'Error creating paper spec', error });
  }
};

// Update paper spec
exports.update = async (req, res) => {
  try {
    const { code, paper_type, thickness } = req.body;

    const spec = await PaperSpec.findOne({ where: { id: req.params.id, is_deleted: false } });

    if (!spec) {
      return res.status(404).json({ message: 'Paper spec not found' });
    }

    await spec.update({
      code,
      paper_type,
      thickness
    });

    res.json(spec);
  } catch (error) {
    res.status(500).json({ message: 'Error updating paper spec', error });
  }
};

// Soft delete paper spec
exports.delete = async (req, res) => {
  try {
    const spec = await PaperSpec.findOne({ where: { id: req.params.id, is_deleted: false } });

    if (!spec) {
      return res.status(404).json({ message: 'Paper spec not found' });
    }

    await spec.update({ is_deleted: true });

    res.json({ message: 'Paper spec deleted successfully (soft delete)' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting paper spec', error });
  }
};
