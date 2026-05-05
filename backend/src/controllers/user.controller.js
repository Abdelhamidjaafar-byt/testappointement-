const User = require('../models/user.model');

// GET /api/users/me
const getMe = async (req, res) => {
  return res.json({ success: true, data: req.user });
};

// PATCH /api/users/me
const updateMe = async (req, res) => {
  try {
    const allowedFields = ['fullName', 'profession', 'phone', 'interventionZone', 'address', 'postalCode', 'city'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    return res.json({ success: true, data: user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

module.exports = { getMe, updateMe };
