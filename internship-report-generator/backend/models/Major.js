const mongoose = require('mongoose');

const majorSchema = new mongoose.Schema({
  degree:        { type: mongoose.Schema.Types.ObjectId, ref: 'Degree', required: true },
  name:          { type: String, required: true, trim: true },
  
  // Report language config
  reportLanguage: { type: String, default: 'English' },
  // e.g., "Hindi", "Gujarati", "Marathi", "Sanskrit", "Urdu", "Arabic", "English"
  
  reportContentType: { type: String, default: 'Text' },
  // e.g., "Text", "Text, Chemical Formula, Images", "Text, Calculation, Formula, Images"
  // "Text, Data Image, Data Analysis", "Text And Slok", etc.

  // AI Prompt Context — what AI should know about this major
  aiPromptContext: { type: String, default: '' },

  // Employment opportunities JSON (from PDF tables)
  employmentOpportunities: [{
    companyType: { type: String },
    positions:   { type: String },
  }],

  // Report sections for this major
  reportSections: [{
    key:         { type: String, required: true },
    title:       { type: String, required: true },
    description: { type: String, default: '' },
  }],

  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Compound unique: same major name can exist under different degrees
majorSchema.index({ degree: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Major', majorSchema);