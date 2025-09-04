const User = require("../models/User");
const { updateTeacherApprovelEmail } = require("../services/emailService");

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("-password").populate("studentProfile.courses")
    res.json(users);
  } catch (err) {
    next(err);
  }
};
// get approved teachers
const getApprovedTeachers = async (req, res, next) => {
  try {
    const teachers = await User.find({
      role: "teacher",
      "teacherProfile.isApproved": "approved",
    }).select("-password");

    res.json(teachers);
  } catch (err) {
    next(err);
  }
};
//get pending users
const getPendingUsers = async (req, res, next) => {
  try {
    const pendingTeachers = await User.find({
      role: "teacher",
      "teacherProfile.isApproved": "pending",
    }).select("-password");

    const pendingStudents = await User.find({
      role: "student",
      "studentProfile.paymentStatus": "pending",
    }).select("-password");

    res.json({
      pendingTeachers,
      pendingStudents,
    });
  } catch (err) {
    next(err);
  }
};
// get verified students
const getVerifiedStudents = async (req, res, next) => {
  try {
    const students = await User.find({
      role: "student",
      "studentProfile.paymentStatus": "verified",
    }).select("-password");

    res.json(students);
  } catch (err) {
    next(err);
  }
};

// Update student profile
const updateStudentProfile = async (req, res, next) => {
  try {
    const {
      educationLevel,
      school,
      parentInfo,
      learningGoals,
      preferredSchedule,
    } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          "studentProfile.educationLevel": educationLevel,
          "studentProfile.school": school,
          "studentProfile.parentInfo": parentInfo,
          "studentProfile.learningGoals": learningGoals,
          "studentProfile.preferredSchedule": preferredSchedule,
        },
      },
      { new: true }
    ).select("-password");

    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};

const updateUserProfile = async (req, res, next) => {
  try {
    const {
      educationLevel,
      school,
      parentInfo,
      learningGoals,
      preferredDays,
      preferredTimeSlots,
      qualification,
      bio,
    } = req.body;
    const updates = {};
    const user = await User.findById(req.user.id);

    // Common updates
    if (req.body.fullName) updates.fullName = req.body.fullName;
    if (req.body.age) updates.age = req.body.age;
    if (req.body.contact) updates.contact = req.body.contact;
    if (req.body.whatsapp) updates.whatsapp = req.body.whatsapp;

    // Student-specific updates
    if (user.role === "student") {
      updates.studentProfile = user.studentProfile || {};
      if (educationLevel)
        updates.studentProfile.educationLevel = educationLevel;
      if (school) updates.studentProfile.school = school;
      if (parentInfo) updates.studentProfile.parentInfo = parentInfo;
      if (learningGoals) updates.studentProfile.learningGoals = learningGoals;
      if (preferredDays) updates.studentProfile.preferredDays = preferredDays;
      // if (preferredTimeSlots) updates.studentProfile.preferredTimeSlots = preferredTimeSlots;
    }

    // Teacher-specific updates
    if (user.role === "teacher") {
      updates.teacherProfile = user.teacherProfile || {};
      if (qualification) updates.teacherProfile.qualification = qualification;
      if (bio) updates.teacherProfile.bio = bio;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};

// Get user by ID
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("studentProfile.courses")
      .populate("studentProfile.preferredTimeSlots")
      .populate("teacherProfile.coursesTeaching");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
};

// Approve or Reject Teacher
const updateTeacherApproval = async (req, res, next) => {
  try {
    const { teacherId, status } = req.body; // action = "approve" | "reject"

    if (!["approved", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status" });
    }

    const teacher = await User.findOne({ _id: teacherId, role: "teacher" });
    if (!teacher) {
      return res
        .status(404)
        .json({ success: false, message: "Teacher not found" });
    }

    teacher.teacherProfile.isApproved = status;
    await teacher.save();
    updateTeacherApprovelEmail(teacher, status);

    res.json({
      success: true,
      message: `Teacher has been ${teacher.isApproved}`,
      teacher,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllUsers,
  getApprovedTeachers,
  getVerifiedStudents,
  getPendingUsers,
  updateStudentProfile,
  updateUserProfile,
  getUserById,
  updateTeacherApproval,
};
