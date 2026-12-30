const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401);
      throw new Error('Not authorized — missing authentication token');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password -resetOtp -resetOtpExpire');
    if (!user) {
      res.status(401);
      throw new Error('Not authorized — user account not found');
    }

    req.user = user;
    next();
  } catch (err) {
    if (res.statusCode === 200) res.status(401);
    next(new Error(err.name === 'TokenExpiredError' ? 'Session expired, please log in again' : err.message || 'Not authorized'));
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403);
  next(new Error('Access denied — administrator privileges required'));
};

module.exports = { protect, adminOnly };
