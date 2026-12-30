const express = require('express');
const router = express.Router();
const { getJobs, getCategoryStats, getJobById, createJob, updateJob, deleteJob } = require('../controllers/jobController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/categories/stats', getCategoryStats);
router.route('/').get(getJobs).post(protect, adminOnly, createJob);
router.route('/:id').get(getJobById).put(protect, adminOnly, updateJob).delete(protect, adminOnly, deleteJob);

module.exports = router;
