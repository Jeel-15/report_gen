const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Auth
  email:      { type: String, required: true, unique: true, lowercase: true },
  password:   { type: String, required: true },
  role:       { type: String, enum: ['student', 'admin'], default: 'student' },
  isActive:   { type: Boolean, default: true },

  // Personal Details
  name:           { type: String, required: true, trim: true },
  villageCityName:{ type: String, default: '' },
  tehsil:         { type: String, default: '' },
  district:       { type: String, default: '' },
  state:          { type: String, default: '' },
  phone:          { type: String, default: '' },
  whatsapp:       { type: String, default: '' },

  // College/Institute Details
  university:     { type: mongoose.Schema.Types.ObjectId, ref: 'University' },
  college:        { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
  degree:         { type: mongoose.Schema.Types.ObjectId, ref: 'Degree' },
  major:          { type: mongoose.Schema.Types.ObjectId, ref: 'Major' },
  rollNumber:     { type: String, default: '' },
  enrollmentNumber: { type: String, default: '' },

  // Industry/Company Details (current/last internship)
  industry:       { type: mongoose.Schema.Types.ObjectId, ref: 'Industry' },
  supervisorName:       { type: String, default: '' },
  supervisorContact:    { type: String, default: '' },

  profileCompleted: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (input) {
  return bcrypt.compare(input, this.password);
};

module.exports = mongoose.model('User', userSchema);