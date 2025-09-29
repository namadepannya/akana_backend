const Layer = require('../models/layer');
const Mastercard = require('../models/mastercard');
const Flute = require('../models/flute');
const PaperSpec = require('../models/PaperSpec');

const sendResponse = (res, statusCode, status, message, data = null) => {
  return res.status(statusCode).json({ status, message, data });
};

// GET all layers by nomc
exports.getByNomc = async (req, res) => {
  try {
    const { nomc } = req.params;
    
    const layers = await Layer.findAll({
      where: { nomc },
      include: [
        { model: Flute, as: 'flute' },
        { model: PaperSpec, as: 'innerPaper' },
        { model: PaperSpec, as: 'mediumPaper' },
        { model: PaperSpec, as: 'outerPaper' }
      ],
      order: [['idLayer', 'ASC']]
    });

    return sendResponse(res, 200, 'success', 'Layers retrieved successfully', layers);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error retrieving layers');
  }
};

// CREATE new layer
// CREATE new layer(s) - HANDLE ARRAY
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

    // PERBAIKAN: Handle array data
    const layersArray = Array.isArray(req.body) ? req.body : [req.body];
    
    console.log('📥 Received layers data:', layersArray);
    
    // Create multiple layers
    const createdLayers = await Promise.all(
      layersArray.map(layerItem => 
        Layer.create({
          nomc,
          ukuran: layerItem.ukuran,
          qty: layerItem.qty,
          flutes_id: layerItem.flutes_id,
          inner_paper_id: layerItem.inner_paper_id,
          medium_paper_id: layerItem.medium_paper_id,
          outer_paper_id: layerItem.outer_paper_id
        })
      )
    );

    console.log('✅ Created layers:', createdLayers);

    return sendResponse(
      res, 
      201, 
      'success', 
      `${createdLayers.length} layer(s) created successfully`, 
      createdLayers
    );
  } catch (error) {
    console.error('❌ Layer creation error:', error);
    return sendResponse(res, 500, 'error', 'Error creating layer', error.message);
  }
};

// UPDATE layer
exports.update = async (req, res) => {
  try {
    const { idLayer } = req.params;
    
    const layer = await Layer.findByPk(idLayer);
    if (!layer) {
      return sendResponse(res, 404, 'error', 'Layer not found');
    }

    await layer.update(req.body);
    return sendResponse(res, 200, 'success', 'Layer updated successfully', layer);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error updating layer');
  }
};

// DELETE layer
exports.delete = async (req, res) => {
  try {
    const { idLayer } = req.params;
    
    const layer = await Layer.findByPk(idLayer);
    if (!layer) {
      return sendResponse(res, 404, 'error', 'Layer not found');
    }

    await layer.destroy();
    return sendResponse(res, 200, 'success', 'Layer deleted successfully');
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, 'error', 'Error deleting layer');
  }
};