const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true },
  // "Professional Resume", "Tasks", "Project Report"
  type:        { type: String, enum: ['resume', 'task', 'report'], required: true },
  price:       { type: Number, default: 0 },
  gstIncluded: { type: Boolean, default: false },
  gstPercent:  { type: Number, default: 18 },
  freeLimit:   { type: Number, default: 0 },
  // For reports: per degree pricing
  degreePricing: [{
    degree: { type: mongoose.Schema.Types.ObjectId, ref: 'Degree' },
    price:  { type: Number, default: 0 },
  }],
  description: { type: String, default: '' },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);