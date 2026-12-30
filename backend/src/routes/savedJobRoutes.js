const express = require('express');
const router = express.Router();
const { getSavedJobs, toggleSavedJob } = require('../controllers/savedJobController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getSavedJobs);
router.post('/:jobId', toggleSavedJob);

module.exports = router;
