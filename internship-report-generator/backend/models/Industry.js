const mongoose = require('mongoose');

const industrySchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  villageCityName:{ type: String, default: '' },
  tehsil:         { type: String, default: '' },
  district:       { type: String, default: '' },
  state:          { type: String, default: '' },
  website:        { type: String, default: '' },
  logo:           { type: String, default: '' }, // file path
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isVerified:     { type: Boolean, default: false },
  isActive:       { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Industry', industrySchema);