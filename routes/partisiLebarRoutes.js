const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const partisiLebarController = require('../controllers/partisiLebarController');

// GET partisi lebar by nomc
router.get('/mastercard/:nomc', authMiddleware, partisiLebarController.getByNomc);

// CREATE new partisi lebar for specific mastercard
router.post('/mastercard/:nomc', authMiddleware, roleMiddleware(['admin']), partisiLebarController.create);

// UPDATE partisi lebar
router.put('/:idPartisiLebar', authMiddleware, roleMiddleware(['admin']), partisiLebarController.update);

// DELETE partisi lebar
router.delete('/:idPartisiLebar', authMiddleware, roleMiddleware(['admin']), partisiLebarController.delete);

module.exports = router;