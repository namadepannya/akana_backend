const PartisiLebar = require('../models/partisiLebar');
const Mastercard = require('../models/mastercard');
const Flute = require('../models/flute');
const PaperSpec = require('../models/PaperSpec');

const sendResponse = (res, statusCode, status, message, data = null) => {
  return res.status(statusCode).json({ status, message, data });
};

// GET all partisi lebar by nomc
exports.getByNomc = async (req, res) => {
  try {
    const { nomc } = req.params;
    
    const partisiLebar = await PartisiLebar.findAll({
      where: { nomc },
      include: [
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ],
      order: [['idPartisiLebar', 'ASC']]
    });

    return sendResponse(res, 200, 'success', 'Partisi lebar retrieved successfully', partisiLebar);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error retrieving partisi lebar');
  }
};

// CREATE new partisi lebar
exports.create = async (req, res) => {
  try {
    const { nomc } = req.params;
    
    // Verify mastercard exists
    const mastercard = await Mastercard.findOne({ 
      where: { nomc, is_deleted: false } 
    });
    
    if (!mastercard) {
      return sendResponse(res, 404, 'error', 'Mastercard not found');
    }

    const partisiData = {
      ...req.body,
      nomc
    };

    const newPartisiLebar = await PartisiLebar.create(partisiData);
    return sendResponse(res, 201, 'success', 'Partisi lebar created successfully', newPartisiLebar);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error creating partisi lebar');
  }
};

// UPDATE partisi lebar
exports.update = async (req, res) => {
  try {
    const { idPartisiLebar } = req.params;
    
    const partisiLebar = await PartisiLebar.findByPk(idPartisiLebar);
    if (!partisiLebar) {
      return sendResponse(res, 404, 'error', 'Partisi lebar not found');
    }

    await partisiLebar.update(req.body);
    return sendResponse(res, 200, 'success', 'Partisi lebar updated successfully', partisiLebar);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error updating partisi lebar');
  }
};

// DELETE partisi lebar
exports.delete = async (req, res) => {
  try {
    const { idPartisiLebar } = req.params;
    
    const partisiLebar = await PartisiLebar.findByPk(idPartisiLebar);
    if (!partisiLebar) {
      return sendResponse(res, 404, 'error', 'Partisi lebar not found');
    }

    await partisiLebar.destroy();
    return sendResponse(res, 200, 'success', 'Partisi lebar deleted successfully');
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error deleting partisi lebar');
  }
};