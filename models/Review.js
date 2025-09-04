const mongoose = require('mongoose');

const reviewSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    designer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    comment: {
      type: String,
      required: true,
    },
    // REMOVED: rating field to strictly follow SRS doc
  },
  { timestamps: true }
);

// Ensure a review is for either a product OR a designer, not both or neither.
reviewSchema.pre('validate', function (next) {
  if ((this.product && this.designer) || (!this.product && !this.designer)) {
    next(new Error('Review must be for either a product or a designer, not both nor none.'));
  } else {
    next();
  }
});

module.exports = mongoose.model('Review', reviewSchema);