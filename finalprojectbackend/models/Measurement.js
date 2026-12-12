const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },

  bust: { type: Number, required: true, min: 1 },
  waist: { type: Number, required: true, min: 1 },
  hip: { type: Number, required: true, min: 1 },
  shoulder: { type: Number, required: true, min: 1 },
  blouseLength: { type: Number, required: true, min: 1 },
  sleeveLength: { type: Number, required: true, min: 1 },
  armhole: { type: Number, required: true, min: 1 },
  frontNeckDepth: { type: Number, required: true, min: 1 },
  backNeckDepth: { type: Number, required: true, min: 1 },

  notes: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Measurement', measurementSchema);