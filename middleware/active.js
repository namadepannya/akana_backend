// middleware/active.js
const User = require('../models/User');

function touchLastActive(req, res, next) {
  try {
    if (req.user && req.user.id) {
      const id = req.user.id;
      // Update asynchronously (do not await), untuk tidak blok response
      User.update({ last_active: new Date() }, { where: { id } })
        .catch(err => {
          console.error('touchLastActive error:', err && err.message);
        });
    }
  } catch (err) {
    console.error('touchLastActive unexpected error', err && err.message);
  }
  next();
}

module.exports = { touchLastActive };
