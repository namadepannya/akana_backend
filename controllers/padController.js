const Pad = require('../models/pad');
const Mastercard = require('../models/mastercard');
const Flute = require('../models/flute');
const PaperSpec = require('../models/PaperSpec');

const sendResponse = (res, statusCode, status, message, data = null) => {
  return res.status(statusCode).json({ status, message, data });
};

// GET all pads by nomc
exports.getByNomc = async (req, res) => {
  try {
    const { nomc } = req.params;
    
    const pads = await Pad.findAll({
      where: { nomc },
      include: [
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ],
      order: [['idPad', 'ASC']]
    });

    return sendResponse(res, 200, 'success', 'Pads retrieved successfully', pads);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error retrieving pads');
  }
};

// CREATE new pad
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

    const padData = {
      ...req.body,
      nomc
    };

    const newPad = await Pad.create(padData);
    return sendResponse(res, 201, 'success', 'Pad created successfully', newPad);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error creating pad');
  }
};

// UPDATE pad
exports.update = async (req, res) => {
  try {
    const { idPad } = req.params;
    
    const pad = await Pad.findByPk(idPad);
    if (!pad) {
      return sendResponse(res, 404, 'error', 'Pad not found');
    }

    await pad.update(req.body);
    return sendResponse(res, 200, 'success', 'Pad updated successfully', pad);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error updating pad');
  }
};

// DELETE pad
exports.delete = async (req, res) => {
  try {
    const { idPad } = req.params;
    
    const pad = await Pad.findByPk(idPad);
    if (!pad) {
      return sendResponse(res, 404, 'error', 'Pad not found');
    }

    await pad.destroy();
    return sendResponse(res, 200, 'success', 'Pad deleted successfully');
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error deleting pad');
  }
};