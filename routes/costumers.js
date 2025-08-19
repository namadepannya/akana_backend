var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const customerController = require('../controllers/costumerController');

// GET all customers (siapapun yang login bisa lihat)
router.get('/', authMiddleware, customerController.getAll);

// GET single customer by id
router.get('/:id', authMiddleware, customerController.getById);

// CREATE new customer (hanya admin)
router.post('/', authMiddleware, roleMiddleware(['admin']), customerController.create);

// UPDATE customer (hanya admin)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), customerController.update);

// DELETE customer (hanya admin)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), customerController.delete);

module.exports = router;
