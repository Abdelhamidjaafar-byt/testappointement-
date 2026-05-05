const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    professional: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    client: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String },
      postalCode: { type: String },
      city: { type: String },
    },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true }, // e.g. "14:00"
    duration: { type: Number, default: 90 }, // in minutes
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
