const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const DesignerProfile = require("../models/DesignerProfile");

const getDesigners = asyncHandler(async (req, res) => {
  // Find all users with the 'designer' role and populate their profile
  const designers = await User.find({ role: "designer" })
    .select("-password") // Don't send password
    .populate({
      path: "designerProfile", // This must match the model name
      model: DesignerProfile,
    });
  res.json(designers);
});

const getDesignerById = asyncHandler(async (req, res) => {
  const designer = await User.findOne({ _id: req.params.id, role: "designer" })
    .select("-password")
    .populate({
      path: "designerProfile",
      model: DesignerProfile,
    });

  if (designer) {
    res.json(designer);
  } else {
    res.status(404);
    throw new Error("Designer not found");
  }
});

module.exports = { getDesigners, getDesignerById };
