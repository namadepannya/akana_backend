var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const mastercardController = require('../controllers/mastercardController');

// GET all mastercards
router.get('/', authMiddleware, mastercardController.getAll);

// GET single mastercard by id
router.get('/:id', authMiddleware, mastercardController.getById);

// CREATE new mastercard (hanya admin)
router.post('/', authMiddleware, roleMiddleware(['admin']), mastercardController.create);

// UPDATE mastercard (hanya admin, tidak bisa update kalau locked)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), mastercardController.update);

// CLONE mastercard (hanya admin)
router.post('/:id/clone', authMiddleware, roleMiddleware(['admin']), mastercardController.clone);

module.exports = router;
