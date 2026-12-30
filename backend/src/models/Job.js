const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 120 },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true },
    companyLogo: { type: String, default: '' },
    location: { type: String, required: [true, 'Location is required'], trim: true },
    workMode: { type: String, enum: ['On-site', 'Remote', 'Hybrid'], default: 'On-site' },
    type: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      default: 'Full-time',
    },
    category: {
      type: String,
      enum: [
        'Engineering',
        'Design',
        'Product',
        'Data & AI',
        'Marketing',
        'Sales',
        'Finance',
        'Operations',
        'HR',
      ],
      default: 'Engineering',
    },
    salary: { type: String, required: [true, 'Salary range is required'], trim: true },
    minSalary: { type: Number, default: 0 },
    maxSalary: { type: Number, default: 0 },
    experienceLevel: {
      type: String,
      enum: ['Fresher', '1-3 Years', '3-5 Years', '5-8 Years', '8+ Years'],
      default: '1-3 Years',
    },
    experienceYears: { type: Number, default: 0 },
    description: { type: String, required: [true, 'Job description is required'], maxlength: 6000 },
    requirements: { type: [String], default: [] },
    responsibilities: { type: [String], default: [] },
    benefits: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'closed'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', companyName: 'text', location: 'text', description: 'text' });

module.exports = mongoose.model('Job', jobSchema);
