var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const typeBoxController = require('../controllers/typeBoxController');

// GET all type boxes (siapapun yang login bisa lihat)
router.get('/', authMiddleware, typeBoxController.getAll);

// GET single type box by id
router.get('/:id', authMiddleware, typeBoxController.getById);

// CREATE new type box (hanya admin)
router.post('/', authMiddleware, roleMiddleware(['admin']), typeBoxController.create);

// UPDATE type box (hanya admin)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), typeBoxController.update);

// DELETE type box (hanya admin)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), typeBoxController.delete);

module.exports = router;
