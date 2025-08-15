var express = require('express');
var router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const usersController = require('../controllers/userController');

// GET all users
router.get('/', usersController.getUsers);

// GET profile (must be logged in)
router.get('/profile', authMiddleware, usersController.getProfile);

// GET admin page (must be admin)
router.get('/admin', authMiddleware, roleMiddleware(['admin']), usersController.getAdminPage);

module.exports = router;
