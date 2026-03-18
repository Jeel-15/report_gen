const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  key:         { type: String, required: true },
  title:       { type: String, required: true },
  description: { type: String, default: '' },
}, { _id: false });

const internshipTypeSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  description:     { type: String, required: true },
  aiPromptContext: { type: String, required: true },
  reportSections:  [sectionSchema],
  icon:            { type: String, default: '📄' },
  isActive:        { type: Boolean, default: true },
  createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('InternshipType', internshipTypeSchema);