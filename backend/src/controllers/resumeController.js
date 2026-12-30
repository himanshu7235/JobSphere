const Resume = require('../models/Resume');

// GET /api/resumes
const getMyResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json({ success: true, count: resumes.length, resumes });
  } catch (err) {
    next(err);
  }
};

// GET /api/resumes/:id
const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) {
      res.status(404);
      throw new Error('Resume not found');
    }
    res.json({ success: true, resume });
  } catch (err) {
    next(err);
  }
};

// POST /api/resumes
const createResume = async (req, res, next) => {
  try {
    const resume = await Resume.create({
      ...req.body,
      user: req.user._id,
      title: req.body.title?.trim() || 'Untitled Resume',
    });
    res.status(201).json({ success: true, resume });
  } catch (err) {
    next(err);
  }
};

// PUT /api/resumes/:id
const updateResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body, user: req.user._id },
      { new: true, runValidators: true }
    );
    if (!resume) {
      res.status(404);
      throw new Error('Resume not found');
    }
    res.json({ success: true, resume });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/resumes/:id
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!resume) {
      res.status(404);
      throw new Error('Resume not found');
    }
    res.json({ success: true, message: 'Resume deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyResumes, getResumeById, createResume, updateResume, deleteResume };
