const User = require('../models/User');
const { sanitizeUser } = require('./authController');

// PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const allowed = ['name', 'phone', 'location', 'headline', 'bio', 'skills', 'education', 'experience', 'linkedin', 'github', 'portfolio'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        user[key] = req.body[key];
      }
    }

    await user.save();
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

// POST /api/users/avatar
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please select an image file (JPG, PNG, or WEBP)');
    }
    const user = await User.findById(req.user._id);
    user.avatar = `/uploads/images/${req.file.filename}`;
    await user.save();
    res.json({ success: true, avatar: user.avatar, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

// POST /api/users/resumes (upload PDF/DOC resume to user library)
const addUploadedResume = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please attach a resume file (PDF, DOC, or DOCX)');
    }
    const user = await User.findById(req.user._id);
    const title = req.body.title?.trim() || req.file.originalname;
    user.uploadedResumes.unshift({
      title,
      fileName: req.file.originalname,
      fileUrl: `/uploads/resumes/${req.file.filename}`,
    });
    await user.save();
    res.status(201).json({ success: true, uploadedResumes: user.uploadedResumes, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/resumes/:resumeId
const deleteUploadedResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.uploadedResumes = user.uploadedResumes.filter(
      (item) => item._id.toString() !== req.params.resumeId
    );
    await user.save();
    res.json({ success: true, uploadedResumes: user.uploadedResumes, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

module.exports = { updateProfile, uploadAvatar, addUploadedResume, deleteUploadedResume };
