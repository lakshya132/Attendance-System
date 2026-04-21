const express = require('express');
const Attendance = require('../models/Attendance');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/mark', protect, authorize('teacher'), async (req, res) => {
  try {
    const { subject, date, records } = req.body;

    if (!subject || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: 'Subject, date and records are required' });
    }

    const results = [];

    for (const entry of records) {
      const savedAttendance = await Attendance.findOneAndUpdate(
        {
          student: entry.studentId,
          subject,
          date
        },
        {
          student: entry.studentId,
          subject,
          date,
          status: entry.status,
          markedBy: req.user._id
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );

      results.push(savedAttendance);
    }

    res.status(201).json({
      message: 'Attendance marked successfully',
      count: results.length,
      data: results
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
