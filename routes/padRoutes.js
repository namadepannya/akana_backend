const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const padController = require('../controllers/padController');

// GET pads by nomc
router.get('/mastercard/:nomc', authMiddleware, padController.getByNomc);

// CREATE new pad for specific mastercard
router.post('/mastercard/:nomc', authMiddleware, roleMiddleware(['admin']), padController.create);

// UPDATE pad
router.put('/:idPad', authMiddleware, roleMiddleware(['admin']), padController.update);

// DELETE pad
router.delete('/:idPad', authMiddleware, roleMiddleware(['admin']), padController.delete);

module.exports = router;