var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const paperSpecController = require('../controllers/paperSpecController');

// GET all paper specs (siapapun yang login bisa lihat)
router.get('/', authMiddleware, paperSpecController.getAll);

// GET single paper spec by id
router.get('/:id', authMiddleware, paperSpecController.getById);

// CREATE new paper spec (hanya admin)
router.post('/', authMiddleware, roleMiddleware(['admin']), paperSpecController.create);

// UPDATE paper spec (hanya admin)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), paperSpecController.update);

// DELETE paper spec (hanya admin, soft delete)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), paperSpecController.delete);

module.exports = router;
