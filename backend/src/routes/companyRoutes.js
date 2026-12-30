const express = require('express');
const router = express.Router();
const { getCompanies, getCompanyById, createCompany, updateCompany, deleteCompany } = require('../controllers/companyController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

router.route('/').get(getCompanies).post(protect, adminOnly, uploadImage.single('logo'), createCompany);
router.route('/:id').get(getCompanyById).put(protect, adminOnly, uploadImage.single('logo'), updateCompany).delete(protect, adminOnly, deleteCompany);

module.exports = router;
