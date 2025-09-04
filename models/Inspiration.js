const mongoose = require('mongoose');

const inspirationSchema = mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    roomType: {
      type: String,
      required: true,
      enum: ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Office', 'Outdoor Space'],
    },
    theme: {
      type: String, // e.g., "Modern", "Minimalist", "Industrial"
    },
    colorScheme: {
      type: String, // e.g., "Neutral", "Warm", "Cool"
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inspiration', inspirationSchema);