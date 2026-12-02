const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const partisiPanjangController = require('../controllers/partisiPanjangController');

// GET partisi panjang by nomc
router.get('/mastercard/:nomc', authMiddleware, partisiPanjangController.getByNomc);

// CREATE new partisi panjang for specific mastercard
router.post('/mastercard/:nomc', authMiddleware, roleMiddleware(['admin']), partisiPanjangController.create);

// UPDATE partisi panjang
router.put('/:idPartisiPanjang', authMiddleware, roleMiddleware(['admin']), partisiPanjangController.update);

// DELETE partisi panjang
router.delete('/:idPartisiPanjang', authMiddleware, roleMiddleware(['admin']), partisiPanjangController.delete);

module.exports = router;