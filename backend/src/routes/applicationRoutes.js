const express = require('express');
const router = express.Router();
const { applyForJob, getMyApplications, getAllApplications, updateApplicationStatus } = require('../controllers/applicationController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

router.post('/', protect, uploadResume.single('resume'), applyForJob);
router.get('/mine', protect, getMyApplications);
router.get('/', protect, adminOnly, getAllApplications);
router.put('/:id/status', protect, adminOnly, updateApplicationStatus);

module.exports = router;
