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
// CREATE new partisi panjang - HANDLE ARRAY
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
    
    console.log('📥 Received partisi panjang data:', partisiArray);
    
    const createdPartisi = await Promise.all(
      partisiArray.map(item => 
        PartisiPanjang.create({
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

    console.log('✅ Created partisi panjang:', createdPartisi);

    return sendResponse(
      res, 
      201, 
      'success', 
      `${createdPartisi.length} partisi panjang created successfully`, 
      createdPartisi
    );
  } catch (error) {
    console.error('❌ Partisi panjang creation error:', error);
    return sendResponse(res, 500, 'error', 'Error creating partisi panjang', error.message);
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