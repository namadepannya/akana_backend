var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const fluteController = require('../controllers/fluteController.js');

// GET all flutes (siapapun yang login bisa lihat)
router.get('/', authMiddleware, fluteController.getAll);

// GET single flute by id
router.get('/:id', authMiddleware, fluteController.getById);

// CREATE new flute (hanya admin)
router.post('/', authMiddleware, roleMiddleware(['admin']), fluteController.create);

// UPDATE flute (hanya admin)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), fluteController.update);

// DELETE flute (hanya admin, soft delete)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), fluteController.delete);

module.exports = router;
