const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service:     { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  report:      { type: mongoose.Schema.Types.ObjectId, ref: 'Report' },
  amount:      { type: Number, required: true },
  gstAmount:   { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  status:      { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
  paymentMethod: { type: String, default: '' },
  transactionId: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);