const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const UserProfile = require('../models/UserProfile');
const DesignerProfile = require('../models/DesignerProfile');
const generateToken = require('../middleware/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { username, email, password, role, firstname, lastname, contactNumber, address, yearsOfExperience, specialization } = req.body;

  // Validation from SRS: Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  // 1. Create the User
  const user = await User.create({
    username,
    email,
    password, // This will be hashed by the pre-save middleware in the User model
    role,
  });

  // 2. Create the User Profile (for ALL roles)
  await UserProfile.create({
    user: user._id,
    firstname,
    lastname,
    contactNumber,
    address,
  });

  // 3. If role is 'designer', create a Designer Profile
  if (role === 'designer') {
    await DesignerProfile.create({
      user: user._id,
      yearsOfExperience,
      specialization, // Expecting an array
    });
  }

  // Respond with user data and token
  if (user) {
    res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  // Check user and compare password using the method defined in the User model
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

module.exports = { registerUser, authUser };