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
// CREATE new partisi lebar - HANDLE ARRAY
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
    const partisiArray = Array.isArray(req.body) ? req.body : [req.body];
    
    console.log('📥 Received partisi lebar data:', partisiArray);
    
    const createdPartisi = await Promise.all(
      partisiArray.map(item => 
        PartisiLebar.create({
          nomc,
          ukuran: item.ukuran,
          qty: item.qty,
          jumlah_lubang: item.jumlah_lubang || null,
          flutes_id: item.flutes_id,
          inner_paper_id: item.inner_paper_id,
          medium_paper_id: item.medium_paper_id,
          outer_paper_id: item.outer_paper_id
        })
      )
    );

    console.log('✅ Created partisi lebar:', createdPartisi);

    return sendResponse(
      res, 
      201, 
      'success', 
      `${createdPartisi.length} partisi lebar created successfully`, 
      createdPartisi
    );
  } catch (error) {
    console.error('❌ Partisi lebar creation error:', error);
    return sendResponse(res, 500, 'error', 'Error creating partisi lebar', error.message);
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