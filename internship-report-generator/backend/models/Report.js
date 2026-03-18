const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Academic
  degree:   { type: mongoose.Schema.Types.ObjectId, ref: 'Degree', required: true },
  major:    { type: mongoose.Schema.Types.ObjectId, ref: 'Major', required: true },
  college:  { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
  university: { type: mongoose.Schema.Types.ObjectId, ref: 'University' },
  
  // Industry
  industry: { type: mongoose.Schema.Types.ObjectId, ref: 'Industry' },
  
  // Report Cover Page (Page 1)
  projectTitle:      { type: String, required: true },
  internshipTitle:   { type: String, default: '' },
  academicYear:      { type: String, default: '' }, // "2025-2026"
  rollNumber:        { type: String, default: '' },
  studentEmail:      { type: String, default: '' },
  
  // Internship details
  supervisorName:       { type: String, default: '' },
  supervisorContact:    { type: String, default: '' },
  duration:             { type: String, default: '' },
  startDate:            { type: String, default: '' },
  endDate:              { type: String, default: '' },
  positionTitle:        { type: String, default: '' },
  
  // User input for AI
  briefDescription:  { type: String, required: true },
  keySkills:         { type: String, default: '' },
  
  // Generated
  reportLanguage:    { type: String, default: 'English' },
  generatedContent:  { type: mongoose.Schema.Types.Mixed, default: {} },
  editedContent:     { type: mongoose.Schema.Types.Mixed, default: {} },
  
  status: {
    type: String,
    enum: ['pending', 'generating', 'generated', 'edited', 'final', 'error'],
    default: 'pending',
  },
  errorMessage: { type: String, default: '' },
  
  // Payment
  isPaid:    { type: Boolean, default: false },
  payment:   { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  downloadCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);