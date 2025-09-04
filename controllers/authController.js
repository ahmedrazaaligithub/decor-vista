const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const {
  sendWelcomeEmail,
  sendTeacherInterviewEmail,
  passwordResetEmail,
} = require("../services/emailService");

// Register user with required field validation
const register = async (req, res, next) => {
  try {
    const {
      fullName,
      age,
      email,
      password,
      contact,
      whatsapp,
      role,
      qualification,
      expertise,
      preferredDays,
      preferredTimeSlots,
    } = req.body;

    // Check required fields
    if (
      !fullName ||
      !age ||
      !email ||
      !password ||
      !contact ||
      !whatsapp ||
      !role
      // !preferredTimeSlots
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (role === "teacher") {
      if (!qualification) {
        return res
          .status(400)
          .json({ message: "Qualification is required for teachers" });
      }
      if (!expertise || !Array.isArray(expertise) || expertise.length === 0) {
        return res
          .status(400)
          .json({ message: "Expertise is required for teachers" });
      }
    }
    if (role === "student") {
      if (preferredDays.length === 0) {
        return res
          .status(400)
          .json({ message: "Preferred days are required for students" });
      }
      if (preferredTimeSlots.length === 0) {
        return res
          .status(400)
          .json({ message: "preferredTimeSlot is required for students" });
      }
    }

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create user
    const userData = {
      fullName,
      age,
      email,
      password,
      contact,
      whatsapp,
      role,
    };

    if (role === "teacher") {
      userData.teacherProfile = {
        qualification,
        expertise,
      };
    }
    if (role === "student") {
      userData.studentProfile = {
        preferredDays,
        preferredTimeSlots,
      };
    }

    user = new User(userData);
    await user.save();

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    // Send appropriate email
    if (role === "teacher") {
      await sendTeacherInterviewEmail(user);
    } else {
      await sendWelcomeEmail(user);
    }

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};
// Login user
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Get current user
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("studentProfile.courses")
      .populate("studentProfile.preferredTimeSlots")
      .populate("teacherProfile.coursesTeaching")
      .populate("studentProfile.attendance");
    res.json(user);
  } catch (err) {
    next(err);
  }
};

//forget
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found with this email address",
      });
    }

    // Generate 6-digit code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const resetCodeExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Save code and expiry to user document
    user.resetCode = resetCode;
    user.resetCodeExpire = resetCodeExpire;
    await user.save();

    passwordResetEmail(user.email, resetCode);

    res.status(200).json({
      success: true,
      message: "Reset code sent to your email",
      email: user.email, // Return email for frontend use
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again later.",
    });
  }
};

// Verify Reset Code Controller
const verifyResetCode = async (req, res) => {
  const { email, code } = req.body;
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.resetCode || !user.resetCodeExpire) {
      return res.status(400).json({
        success: false,
        message: "No reset code requested for this email",
      });
    }

    if (user.resetCode !== code) {
      return res.status(400).json({
        success: false,
        message: "Invalid reset code",
      });
    }

    if (user.resetCodeExpire < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Reset code has expired",
      });
    }

    res.status(200).json({
      success: true,
      message: "Code verified successfully",
      email: user.email,
    });
  } catch (error) {
    console.error("Verify reset code error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
// Reset Password Controller
const resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    user.password = newPassword; // ← Set raw password here
    user.resetCode = null;
    user.resetCodeExpire = null;
    await user.save(); // ← Schema pre-save hook will hash automatically

    res
      .status(200)
      .json({ success: true, message: "Password reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  verifyResetCode,
  resetPassword,
};
