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
// CREATE new pad(s) - HANDLE ARRAY
exports.create = async (req, res) => {
  try {
    const { nomc } = req.params;
    
    const mastercard = await Mastercard.findOne({ 
      where: { nomc, is_deleted: false } 
    });
    
    if (!mastercard) {
      return sendResponse(res, 404, 'error', 'Mastercard not found');
    }

    // PERBAIKAN: Handle array data
    const padsArray = Array.isArray(req.body) ? req.body : [req.body];
    
    console.log('📥 Received pads data:', padsArray);
    
    const createdPads = await Promise.all(
      padsArray.map(padItem => 
        Pad.create({
          nomc,
          ukuran: padItem.ukuran,
          qty: padItem.qty,
          flutes_id: padItem.flutes_id,
          inner_paper_id: padItem.inner_paper_id,
          medium_paper_id: padItem.medium_paper_id,
          outer_paper_id: padItem.outer_paper_id
        })
      )
    );

    console.log('✅ Created pads:', createdPads);

    return sendResponse(
      res, 
      201, 
      'success', 
      `${createdPads.length} pad(s) created successfully`, 
      createdPads
    );
  } catch (error) {
    console.error('❌ Pad creation error:', error);
    return sendResponse(res, 500, 'error', 'Error creating pad', error.message);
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