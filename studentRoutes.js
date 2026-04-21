const express = require('express');
const Attendance = require('../models/Attendance');
const calculateAttendance = require('../utils/calculateAttendance');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', protect, authorize('student'), async (req, res) => {
  try {
    const records = await Attendance.find({ student: req.user._id }).sort({ date: -1 });
    const summary = calculateAttendance(records);

    res.json({
      student: {
        name: req.user.name,
        collegeId: req.user.collegeId,
        department: req.user.department,
        semester: req.user.semester
      },
      summary,
      records
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/attendance', protect, authorize('student'), async (req, res) => {
  try {
    const records = await Attendance.find({ student: req.user._id }).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
