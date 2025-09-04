const asyncHandler = require('express-async-handler');
const Inspiration = require('../models/Inspiration');

const getInspiration = asyncHandler(async (req, res) => {
  // Filtering from SRS: by roomType, theme, colorScheme
  const { roomType, theme, colorScheme } = req.query;

  let filter = {};
  if (roomType) filter.roomType = roomType;
  if (theme) filter.theme = { $regex: theme, $options: 'i' };
  if (colorScheme) filter.colorScheme = { $regex: colorScheme, $options: 'i' };

  const inspiration = await Inspiration.find(filter);
  res.json(inspiration);
});

module.exports = { getInspiration };