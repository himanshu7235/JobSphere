const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, deleteUser, getContactMessages } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);
router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/messages', getContactMessages);

module.exports = router;
