const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');

// GET /api/saved-jobs
const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ user: req.user._id })
      .populate('job')
      .sort({ createdAt: -1 });
    const filtered = saved.filter((item) => Boolean(item.job));
    res.json({ success: true, count: filtered.length, savedJobs: filtered });
  } catch (err) {
    next(err);
  }
};

// POST /api/saved-jobs/:jobId (toggle save/unsave)
const toggleSavedJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }

    const existing = await SavedJob.findOne({ user: req.user._id, job: jobId });
    if (existing) {
      await existing.deleteOne();
      return res.json({ success: true, saved: false, message: 'Removed from saved jobs' });
    }

    await SavedJob.create({ user: req.user._id, job: jobId });
    res.status(201).json({ success: true, saved: true, message: 'Job saved successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSavedJobs, toggleSavedJob };
