const mongoose = require('mongoose');

const productSchema = mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
    },
    category: {
      type: String, // e.g., "Furniture", "Lighting"
      required: true,
    },
    brand: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
    },
    image: {
      type: String, // URL to the image
    },
    purchaseLink: {
      type: String, // Link to partner website (3rd Party Purchase Links from SRS)
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);