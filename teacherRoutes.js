const express = require('express');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const calculateAttendance = require('../utils/calculateAttendance');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/students', protect, authorize('teacher'), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password').sort({ name: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/dashboard', protect, authorize('teacher'), async (req, res) => {
  try {
    const studentCount = await User.countDocuments({ role: 'student' });
    const attendanceCount = await Attendance.countDocuments();

    res.json({
      teacher: {
        name: req.user.name,
        collegeId: req.user.collegeId,
        subject: req.user.subject
      },
      stats: {
        totalStudents: studentCount,
        totalAttendanceEntries: attendanceCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/report/:studentId', protect, authorize('teacher'), async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId).select('-password');

    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    const records = await Attendance.find({ student: student._id }).sort({ date: -1 });
    const summary = calculateAttendance(records);

    res.json({ student, summary, records });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
