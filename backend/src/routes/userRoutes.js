const express = require('express');
const router = express.Router();
const { updateProfile, uploadAvatar, addUploadedResume, deleteUploadedResume } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { uploadImage, uploadResume } = require('../middleware/uploadMiddleware');

router.use(protect);
router.put('/profile', updateProfile);
router.post('/avatar', uploadImage.single('avatar'), uploadAvatar);
router.post('/resumes', uploadResume.single('resume'), addUploadedResume);
router.delete('/resumes/:resumeId', deleteUploadedResume);

module.exports = router;
