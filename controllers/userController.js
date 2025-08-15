// controllers/usersController.js
exports.getUsers = async (req, res) => {
  try {
    // Contoh: ambil semua user dari database
    // const users = await User.findAll();

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: [] // nanti isi dari DB
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
      error: err.message
    });
  }
};

exports.getProfile = (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: req.user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile',
      error: err.message
    });
  }
};

exports.getAdminPage = (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Welcome admin',
      data: null
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to load admin page',
      error: err.message
    });
  }
};
