const mongoose = require('mongoose');

const designerProfileSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    yearsOfExperience: {
      type: Number,
    },
    specialization: {
      type: [String], // Array of strings e.g., ["Modern", "Office"]
    },
    portfolio: {
      type: [String], // Array of image URLs
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DesignerProfile', designerProfileSchema);