const asyncHandler = require('express-async-handler');
const UserProfile = require('../models/UserProfile');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  // req.user was set in the authMiddleware
  const userProfile = await UserProfile.findOne({ user: req.user._id });

  if (userProfile) {
    res.json(userProfile);
  } else {
    res.status(404);
    throw new Error('Profile not found');
  }
});
const updateUserProfile = asyncHandler(async (req, res) => {
  const userProfile = await UserProfile.findOne({ user: req.user._id });

  if (userProfile) {
    userProfile.firstname = req.body.firstname || userProfile.firstname;
    userProfile.lastname = req.body.lastname || userProfile.lastname;
    userProfile.contactNumber = req.body.contactNumber || userProfile.contactNumber;
    userProfile.address = req.body.address || userProfile.address;

    const updatedProfile = await userProfile.save();
    res.json(updatedProfile);
  } else {
    res.status(404);
    throw new Error('Profile not found');
  }
});

module.exports = { getUserProfile, updateUserProfile };