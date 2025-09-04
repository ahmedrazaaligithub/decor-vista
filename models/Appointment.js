const mongoose = require('mongoose');

const appointmentSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    designer: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    scheduledDateTime: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['Requested', 'Confirmed', 'Rejected', 'Completed', 'Cancelled'], // CHANGED
      default: 'Requested', // CHANGED
    },
    notes: {
      type: String, // Client's initial project brief from SRS
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);