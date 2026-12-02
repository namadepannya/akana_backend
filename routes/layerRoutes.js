const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const layerController = require('../controllers/layerController');

// GET layers by nomc
router.get('/mastercard/:nomc', authMiddleware, layerController.getByNomc);

// CREATE new layer for specific mastercard
router.post('/mastercard/:nomc', authMiddleware, roleMiddleware(['admin']), layerController.create);

// UPDATE layer
router.put('/:idLayer', authMiddleware, roleMiddleware(['admin']), layerController.update);

// DELETE layer
router.delete('/:idLayer', authMiddleware, roleMiddleware(['admin']), layerController.delete);

module.exports = router;