const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    source: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ['daily', 'monthly'], default: 'monthly' },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

incomeSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Income', incomeSchema);
