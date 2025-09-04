const asyncHandler = require('express-async-handler');
const Availability = require('../models/Availability');

// @desc    Add available time slot (For Designers)
// @route   POST /api/availability
// @access  Private (Designer only)
const addAvailability = asyncHandler(async (req, res) => {
  const { startTime, endTime } = req.body;

  // Check if user is a designer
  if (req.user.role !== 'designer') {
    res.status(403);
    throw new Error('Only designers can add availability slots');
  }

  const availability = await Availability.create({
    designer: req.user._id,
    startTime,
    endTime,
  });

  res.status(201).json(availability);
});

// @desc    Get logged-in designer's availability
// @route   GET /api/availability/my-availability
// @access  Private (Designer only)
const getMyAvailability = asyncHandler(async (req, res) => {
  if (req.user.role !== 'designer') {
    res.status(403);
    throw new Error('Only designers can view their availability');
  }

  const availability = await Availability.find({ designer: req.user._id });
  res.json(availability);
});

const getDesignerAvailability = asyncHandler(async (req, res) => {
  const { designerId } = req.params;

  const currentTime = new Date();
  const availability = await Availability.find({
    designer: designerId,
    isAvailable: true,
    startTime: { $gt: currentTime } // Only show future slots
  });

  res.json(availability);
});

module.exports = { addAvailability, getMyAvailability, getDesignerAvailability };