const ContactMessage = require('../models/ContactMessage');

// POST /api/contact
const submitMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('All fields are required');
    }
    const created = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({
      success: true,
      message: 'Thanks for reaching out! Our team will respond shortly.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitMessage };
