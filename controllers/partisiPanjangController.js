const PartisiPanjang = require('../models/partisiPanjang');
const Mastercard = require('../models/mastercard');
const Flute = require('../models/flute');
const PaperSpec = require('../models/PaperSpec');

const sendResponse = (res, statusCode, status, message, data = null) => {
  return res.status(statusCode).json({ status, message, data });
};

// GET all partisi panjang by nomc
exports.getByNomc = async (req, res) => {
  try {
    const { nomc } = req.params;
    
    const partisiPanjang = await PartisiPanjang.findAll({
      where: { nomc },
      include: [
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ],
      order: [['idPartisiPanjang', 'ASC']]
    });

    return sendResponse(res, 200, 'success', 'Partisi panjang retrieved successfully', partisiPanjang);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error retrieving partisi panjang');
  }
};

// CREATE new partisi panjang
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

    const newPartisiPanjang = await PartisiPanjang.create(partisiData);
    return sendResponse(res, 201, 'success', 'Partisi panjang created successfully', newPartisiPanjang);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error creating partisi panjang');
  }
};

// UPDATE partisi panjang
exports.update = async (req, res) => {
  try {
    const { idPartisiPanjang } = req.params;
    
    const partisiPanjang = await PartisiPanjang.findByPk(idPartisiPanjang);
    if (!partisiPanjang) {
      return sendResponse(res, 404, 'error', 'Partisi panjang not found');
    }

    await partisiPanjang.update(req.body);
    return sendResponse(res, 200, 'success', 'Partisi panjang updated successfully', partisiPanjang);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error updating partisi panjang');
  }
};

// DELETE partisi panjang
exports.delete = async (req, res) => {
  try {
    const { idPartisiPanjang } = req.params;
    
    const partisiPanjang = await PartisiPanjang.findByPk(idPartisiPanjang);
    if (!partisiPanjang) {
      return sendResponse(res, 404, 'error', 'Partisi panjang not found');
    }

    await partisiPanjang.destroy();
    return sendResponse(res, 200, 'success', 'Partisi panjang deleted successfully');
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error deleting partisi panjang');
  }
};