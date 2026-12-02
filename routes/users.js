// routes/users.js
var express = require("express");
var router = express.Router();
const { authMiddleware, roleMiddleware } = require("../middleware/auth");
const { touchLastActive } = require("../middleware/active");
const usersController = require("../controllers/userController");

// apply authentication and touchLastActive for all routes in this router
// if you'd prefer to allow some public routes, remove this line and protect individually.
router.use(authMiddleware, touchLastActive);

// GET all users (paginated + search)
router.get("/", usersController.getUsers);

// GET single user by id
router.get("/:id", usersController.getUserById);

// CREATE user (admin only)
router.post("/", roleMiddleware(["admin"]), usersController.createUser);

// UPDATE user (admin only for simplicity; adjust as needed)
router.put("/:id", roleMiddleware(["admin"]), usersController.updateUser);

// DELETE user (admin only)
router.delete("/:id", roleMiddleware(["admin"]), usersController.deleteUser);

// GET profile (must be logged in) — we already applied auth middleware globally, but keep explicit
router.get("/profile", usersController.getProfile);

// GET admin page (must be admin)
router.get(
  "/admin",
  roleMiddleware(["admin"]),
  usersController.getAdminPage
);

module.exports = router;
