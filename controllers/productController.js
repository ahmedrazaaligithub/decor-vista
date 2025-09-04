const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

const getProducts = asyncHandler(async (req, res) => {
  // Get query parameters for filtering (from SRS: by category, brand, etc.)
  const { category, brand, search } = req.query;

  // Build a filter object
  let filter = {};
  if (category) filter.category = { $regex: category, $options: 'i' }; // Case-insensitive
  if (brand) filter.brand = { $regex: brand, $options: 'i' };

  // Search across productName and description
  if (search) {
    filter.$or = [
      { productName: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const products = await Product.find(filter);
  res.json(products);
});
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    res.json(product);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

module.exports = { getProducts, getProductById };