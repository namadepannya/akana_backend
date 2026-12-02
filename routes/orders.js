// routes/orders.js
var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const orderController = require('../controllers/orderController');
const upload = require('../config/upload');

// GET all orders (dengan pagination & search)
router.get('/', authMiddleware, orderController.getAll);

// ✅ PENTING: Route /next-po harus SEBELUM /:id
// Karena kalau setelah /:id, Express akan menganggap "next-po" sebagai ID
router.get('/next-po', authMiddleware, orderController.getNextNoPo);

// GET total count orders
router.get('/count', authMiddleware, orderController.getCount);

// Stats routes
router.get('/stats/monthly', authMiddleware, orderController.getMonthlyStats);
router.get('/stats/yearly', authMiddleware, orderController.getYearlyStats);

// Upload bukti penerimaan
router.post('/:id/upload-bukti', authMiddleware, roleMiddleware(['admin']), upload.single('bukti'), orderController.uploadBukti);

// GET single order by ID
router.get('/:id', authMiddleware, orderController.getById);

// CREATE new order (admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), orderController.create);

// ❌ UPDATE DISABLED - Order tidak bisa diubah setelah dibuat untuk mencegah manipulasi
// router.put('/:id', authMiddleware, roleMiddleware(['admin']), orderController.update);

// DELETE order (admin only, soft delete)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), orderController.delete);

module.exports = router;