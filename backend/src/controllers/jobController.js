const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');

// GET /api/jobs
const getJobs = async (req, res, next) => {
  try {
    const { search, location, type, workMode, experience, category, minSalary, maxSalary, featured, sort, includeClosed } = req.query;
    const filter = {};

    if (includeClosed !== 'true') filter.status = 'active';
    if (featured === 'true') filter.featured = true;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { requirements: { $regex: search, $options: 'i' } },
      ];
    }

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (type) filter.type = { $in: String(type).split(',') };
    if (workMode) filter.workMode = { $in: String(workMode).split(',') };
    if (experience) filter.experienceLevel = { $in: String(experience).split(',') };
    if (category) filter.category = { $in: String(category).split(',') };

    if (minSalary) filter.maxSalary = { $gte: Number(minSalary) };
    if (maxSalary) filter.minSalary = { $lte: Number(maxSalary) };

    let sortObj = { createdAt: -1 };
    if (sort === 'oldest') sortObj = { createdAt: 1 };
    if (sort === 'salary_desc') sortObj = { maxSalary: -1 };
    if (sort === 'salary_asc') sortObj = { minSalary: 1 };

    const jobs = await Job.find(filter).populate('company', 'name industry logo location').sort(sortObj);
    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    next(err);
  }
};

// GET /api/jobs/categories/stats
const getCategoryStats = async (_req, res, next) => {
  try {
    const stats = await Job.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ success: true, categories: stats.map((s) => ({ name: s._id, count: s.count })) });
  } catch (err) {
    next(err);
  }
};

// GET /api/jobs/:id
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('company');
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }
    const applicationCount = await Application.countDocuments({ job: job._id });
    res.json({ success: true, job, applicationCount });
  } catch (err) {
    next(err);
  }
};

// POST /api/jobs (Admin)
const createJob = async (req, res, next) => {
  try {
    let companyName = req.body.companyName?.trim();
    let companyLogo = req.body.companyLogo || '';
    if (req.body.company) {
      const companyDoc = await Company.findById(req.body.company);
      if (companyDoc) {
        companyName = companyDoc.name;
        companyLogo = companyDoc.logo || '';
      }
    }

    const toArray = (val) =>
      Array.isArray(val)
        ? val.filter(Boolean)
        : typeof val === 'string'
        ? val.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

    const job = await Job.create({
      ...req.body,
      companyName,
      companyLogo,
      requirements: toArray(req.body.requirements),
      responsibilities: toArray(req.body.responsibilities),
      benefits: toArray(req.body.benefits),
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, job });
  } catch (err) {
    next(err);
  }
};

// PUT /api/jobs/:id (Admin)
const updateJob = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.company) {
      const companyDoc = await Company.findById(updates.company);
      if (companyDoc) {
        updates.companyName = companyDoc.name;
        updates.companyLogo = companyDoc.logo || '';
      }
    }
    for (const field of ['requirements', 'responsibilities', 'benefits']) {
      if (typeof updates[field] === 'string') {
        updates[field] = updates[field].split(',').map((s) => s.trim()).filter(Boolean);
      }
    }

    const job = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }
    res.json({ success: true, job });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/jobs/:id (Admin)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }
    await Promise.all([
      Application.deleteMany({ job: job._id }),
      SavedJob.deleteMany({ job: job._id }),
    ]);
    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getJobs, getCategoryStats, getJobById, createJob, updateJob, deleteJob };
