const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: [true, 'Resume title is required'], trim: true, maxlength: 100 },
    template: {
      type: String,
      enum: ['executive', 'modern', 'minimal'],
      default: 'executive',
    },
    personalInfo: {
      fullName: { type: String, default: '' },
      jobTitle: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      website: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
    },
    summary: { type: String, default: '' },
    skills: { type: [String], default: [] },
    education: {
      type: [
        {
          institution: { type: String, default: '' },
          degree: { type: String, default: '' },
          fieldOfStudy: { type: String, default: '' },
          startDate: { type: String, default: '' },
          endDate: { type: String, default: '' },
          score: { type: String, default: '' },
        },
      ],
      default: [],
    },
    experience: {
      type: [
        {
          company: { type: String, default: '' },
          role: { type: String, default: '' },
          location: { type: String, default: '' },
          startDate: { type: String, default: '' },
          endDate: { type: String, default: '' },
          current: { type: Boolean, default: false },
          description: { type: String, default: '' },
        },
      ],
      default: [],
    },
    projects: {
      type: [
        {
          name: { type: String, default: '' },
          technologies: { type: String, default: '' },
          link: { type: String, default: '' },
          description: { type: String, default: '' },
        },
      ],
      default: [],
    },
    certifications: {
      type: [
        {
          name: { type: String, default: '' },
          issuer: { type: String, default: '' },
          date: { type: String, default: '' },
        },
      ],
      default: [],
    },
    achievements: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
