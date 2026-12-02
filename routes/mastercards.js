var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const mastercardController = require('../controllers/mastercardController');

// route/mastercards.js
router.get('/', authMiddleware, mastercardController.getAll);

// GET total count mastercards
router.get('/count', authMiddleware, mastercardController.getCount);

// GET single mastercard by nomc
router.get('/:nomc', authMiddleware, mastercardController.getByNomc);

// CREATE new mastercard (admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), mastercardController.create);

// UPDATE mastercard (admin only, tidak bisa update kalau locked)
router.put('/:nomc', authMiddleware, roleMiddleware(['admin']), mastercardController.update);

// CLONE mastercard (admin only)
router.post('/:nomc/clone', authMiddleware, roleMiddleware(['admin']), mastercardController.clone);

// Apakah ada route DELETE ini?
router.delete('/:nomc', authMiddleware, roleMiddleware(['admin']), mastercardController.delete);

module.exports = router;
