var express = require("express");
var router = express.Router();
const { authMiddleware, roleMiddleware } = require("../middleware/auth");
const usersController = require("../controllers/userController");

// GET all users
router.get("/", usersController.getUsers);

// GET single user by id
router.get("/:id", usersController.getUserById);

// CREATE user
router.post("/", usersController.createUser);

// UPDATE user
router.put("/:id", usersController.updateUser);

// DELETE user
router.delete("/:id", usersController.deleteUser);

// GET profile (must be logged in)
router.get("/profile", authMiddleware, usersController.getProfile);

// GET admin page (must be admin)
router.get(
  "/admin",
  authMiddleware,
  roleMiddleware(["admin"]),
  usersController.getAdminPage
);

module.exports = router;
