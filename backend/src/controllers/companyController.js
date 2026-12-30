const Company = require('../models/Company');
const Job = require('../models/Job');

// GET /api/companies
const getCompanies = async (req, res, next) => {
  try {
    const { search, featured } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }
    if (featured === 'true') filter.isFeatured = true;

    const companies = await Company.find(filter).sort({ isFeatured: -1, createdAt: -1 }).lean();

    // Attach open job counts per company
    const counts = await Job.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$company', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

    const data = companies.map((c) => ({
      ...c,
      openJobs: countMap[String(c._id)] || 0,
    }));

    res.json({ success: true, count: data.length, companies: data });
  } catch (err) {
    next(err);
  }
};

// GET /api/companies/:id
const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).lean();
    if (!company) {
      res.status(404);
      throw new Error('Company not found');
    }
    const jobs = await Job.find({ company: company._id, status: 'active' }).sort({ createdAt: -1 });
    res.json({ success: true, company, jobs });
  } catch (err) {
    next(err);
  }
};

// POST /api/companies (Admin)
const createCompany = async (req, res, next) => {
  try {
    const company = await Company.create({
      ...req.body,
      logo: req.file ? `/uploads/images/${req.file.filename}` : req.body.logo || '',
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, company });
  } catch (err) {
    next(err);
  }
};

// PUT /api/companies/:id (Admin)
const updateCompany = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.logo = `/uploads/images/${req.file.filename}`;

    const company = await Company.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!company) {
      res.status(404);
      throw new Error('Company not found');
    }

    // Keep cached companyName/companyLogo on jobs synced
    await Job.updateMany(
      { company: company._id },
      { companyName: company.name, companyLogo: company.logo }
    );

    res.json({ success: true, company });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/companies/:id (Admin)
const deleteCompany = async (req, res, next) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) {
      res.status(404);
      throw new Error('Company not found');
    }
    res.json({ success: true, message: 'Company deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCompanies, getCompanyById, createCompany, updateCompany, deleteCompany };
