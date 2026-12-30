const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

// POST /api/applications
const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter, existingResumeUrl, existingResumeName } = req.body;
    if (!jobId) {
      res.status(400);
      throw new Error('Job ID is required');
    }

    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }
    if (job.status !== 'active') {
      res.status(400);
      throw new Error('This job is no longer accepting applications');
    }

    const duplicate = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (duplicate) {
      res.status(409);
      throw new Error('You have already applied for this job');
    }

    let resumeUrl = existingResumeUrl?.trim() || '';
    let resumeName = existingResumeName?.trim() || 'Uploaded Resume';

    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;
      resumeName = req.file.originalname;

      // Save newly uploaded resume to user library too
      await User.findByIdAndUpdate(req.user._id, {
        $push: {
          uploadedResumes: {
            $each: [{ title: req.file.originalname, fileName: req.file.originalname, fileUrl: resumeUrl }],
            $position: 0,
          },
        },
      });
    }

    if (!resumeUrl) {
      res.status(400);
      throw new Error('Please upload a resume file or select an existing resume');
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      resumeUrl,
      resumeName,
      coverLetter: coverLetter?.trim() || '',
      status: 'Pending',
    });

    const populated = await Application.findById(application._id).populate('job', 'title companyName location type salary workMode');
    res.status(201).json({ success: true, application: populated });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/mine
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title companyName companyLogo location type salary workMode status')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications (Admin)
const getAllApplications = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;

    let applications = await Application.find(filter)
      .populate('job', 'title companyName location type')
      .populate('applicant', 'name email phone location headline avatar')
      .sort({ createdAt: -1 })
      .lean();

    if (search) {
      const q = search.toLowerCase();
      applications = applications.filter(
        (a) =>
          a.applicant?.name?.toLowerCase().includes(q) ||
          a.applicant?.email?.toLowerCase().includes(q) ||
          a.job?.title?.toLowerCase().includes(q) ||
          a.job?.companyName?.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

// PUT /api/applications/:id/status (Admin)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const valid = ['Pending', 'Reviewed', 'Shortlisted', 'Rejected', 'Selected'];
    if (!valid.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Allowed: ${valid.join(', ')}`);
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status, ...(adminNotes !== undefined ? { adminNotes } : {}) },
      { new: true }
    )
      .populate('job', 'title companyName')
      .populate('applicant', 'name email');

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    res.json({ success: true, application });
  } catch (err) {
    next(err);
  }
};

module.exports = { applyForJob, getMyApplications, getAllApplications, updateApplicationStatus };
