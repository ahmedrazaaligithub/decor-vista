require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const cron = require('node-cron');
const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Database connection
connectDB();

// Schedule monthly reports (runs on 1st of every month at 3:00 AM)
// cron.schedule('0 3 1 * *', async () => {
//   console.log('⏰ Running monthly report generation...');
//   try {
//     const lastMonth = new Date();
//     lastMonth.setMonth(lastMonth.getMonth() - 1);
//     const monthString = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`;
    
//     const activeStudents = await User.find({
//       role: 'student',
//       'studentProfile.courses': { $exists: true, $not: { $size: 0 } }
//     });

//     console.log(`📊 Generating reports for ${activeStudents.length} students...`);
    
//     await Promise.all(activeStudents.map(student => 
//       generateMonthlyReport(student._id, monthString)
//     ));

//     console.log('✅ Monthly reports completed');
//   } catch (err) {
//     console.error('❌ Report generation failed:', err);
//   }
// });
// =======================================================

// Basic route
app.get('/', (req, res) => {
  res.send('Learning Platform API');
});

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/courses', require('./routes/course.routes'));
app.use('/api/attendance', require('./routes/attendance.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/time-slots', require('./routes/timeSlot.routes'));
app.use('/api/teachers', require('./routes/teacher.routes'));
app.use('/api/submissions', require('./routes/submission.routes'));
app.use('/api/certificates', require('./routes/certificate.routes'));
// Add with other routes
app.use('/api/sessions', require('./routes/session.routes'));
// app.use("/api/quizes", require("./routes/quizRoutes"));
app.use("/api/questions", require("./routes/question.routes"));

// Error handler middleware
app.use(require('./middleware/errorHandler'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});