const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Company name is required'], trim: true, unique: true },
    industry: { type: String, trim: true, default: 'Technology' },
    location: { type: String, required: [true, 'Location is required'], trim: true },
    website: { type: String, trim: true, default: '' },
    logo: { type: String, default: '' },
    size: { type: String, trim: true, default: '50-200 employees' },
    founded: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    benefits: { type: [String], default: [] },
    hiringSteps: {
      type: [
        {
          title: { type: String, trim: true },
          description: { type: String, trim: true },
        },
      ],
      default: [],
    },
    isFeatured: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);
