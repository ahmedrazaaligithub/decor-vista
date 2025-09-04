const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, "Full name is required"],
  },
  age: {
    type: Number,
    required: [true, "Age is required"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    match: [/\S+@\S+\.\S+/, "is invalid"],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: 6,
  },
  contact: {
    type: String,
    required: [true, "Contact number is required"],
  },
  whatsapp: {
    type: String,
    required: [true, "WhatsApp number is required"],
  },
  role: {
    type: String,
    enum: ["student", "teacher", "admin"],
    required: [true, "Role is required"],
  },
  studentProfile: {
    courses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    attendance: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Attendance",
      },
    ],
    paymentStatus: {
      type: String,
      enum: ["pending", "verified", "cancelled"],
      default: "pending",
    },
    preferredDays: [
      {
        type: String,
        enum: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
      },
    ],
    preferredTimeSlots: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TimeSlot",
      },
    ],
    monthlyReports: [
      {
        month: String, // Format: "YYYY-MM"
        attendancePercentage: Number,
        assignmentsCompleted: Number,
        averageGrade: Number,
        feedback: String,
      },
    ],
  },
  teacherProfile: {
    isApproved: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    coursesTeaching: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    qualification: {
      type: String,
      required: function () {
        return this.role === "teacher";
      },
    },
    expertise: [
      {
        type: String,
        enum: ["react.js", "web", "mobile", "ai", "database", "design"],
        required: true,
      },
    ],
    quizResults: [
      {
        quiz: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Quiz",
          required: true,
        },
        score: {
          type: Number,
          required: true,
        },
        totalPoints: {
          type: Number,
          required: true,
        },
        percentage: {
          type: Number,
          required: true,
        },
        submittedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    quizPercentage: {
      type: Number,
      default: 0,
    },
  },
  resetCode: String,
  resetCodeExpire: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Password hashing middleware
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Password comparison method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
