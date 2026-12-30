const User = require('../models/User');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const ContactMessage = require('../models/ContactMessage');

// GET /api/admin/stats
const getDashboardStats = async (_req, res, next) => {
  try {
    const [totalUsers, totalJobs, activeJobs, totalCompanies, totalApplications, totalResumes, statusBreakdown, categoryBreakdown, recentApplications] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      Company.countDocuments(),
      Application.countDocuments(),
      Resume.countDocuments(),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Job.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Application.find()
        .populate('applicant', 'name email')
        .populate('job', 'title companyName')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const statusMap = { Pending: 0, Reviewed: 0, Shortlisted: 0, Rejected: 0, Selected: 0 };
    for (const s of statusBreakdown) {
      if (statusMap[s._id] !== undefined) statusMap[s._id] = s.count;
    }

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalJobs,
        activeJobs,
        totalCompanies,
        totalApplications,
        totalResumes,
        statusBreakdown: statusMap,
        categoryBreakdown: categoryBreakdown.map((c) => ({ name: c._id, count: c.count })),
        recentApplications,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }
    const users = await User.find(filter).select('-password -resetOtp -resetOtpExpire').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id)) {
      res.status(400);
      throw new Error('You cannot delete your own administrator account');
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    await Application.deleteMany({ applicant: user._id });
    res.json({ success: true, message: 'User removed successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/messages
const getContactMessages = async (_req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, messages });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats, getAllUsers, deleteUser, getContactMessages };
