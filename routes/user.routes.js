const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/roles");

// Get all users
router.get("/", auth, checkRole(["admin"]), userController.getAllUsers);

// ✅ Static routes should always be above the dynamic `/:id` route
router.get("/approved-teachers", auth, userController.getApprovedTeachers);
router.get(
  "/pending-users",
  auth,
  checkRole(["admin"]),
  userController.getPendingUsers
);
router.get("/verified-students", auth, userController.getVerifiedStudents);
// Admin: approve or reject teacher
router.put(
  "/teacher-approval",
  auth,
  checkRole(["admin"]),
  userController.updateTeacherApproval
);

// Update student profile
router.put("/student-profile", auth, userController.updateStudentProfile);

// Update profile (for both student and teacher)
router.put("/profile", auth, userController.updateUserProfile);

// ✅ Keep this at the very bottom
router.get("/:id", auth, userController.getUserById);

module.exports = router;
