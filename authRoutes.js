const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const loginUser = async (req, res, expectedRole) => {
  const { collegeId, password } = req.body;

  if (!collegeId || !password) {
    return res.status(400).json({ message: 'College ID and password are required' });
  }

  const user = await User.findOne({ collegeId, role: expectedRole });

  if (!user) {
    return res.status(401).json({ message: `Invalid ${expectedRole} credentials` });
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return res.status(401).json({ message: `Invalid ${expectedRole} credentials` });
  }

  res.json({
    message: 'Login successful',
    token: generateToken(user._id),
    user: {
      id: user._id,
      name: user.name,
      collegeId: user.collegeId,
      role: user.role,
      department: user.department,
      semester: user.semester,
      subject: user.subject
    }
  });
};

router.post('/student/login', async (req, res) => {
  try {
    await loginUser(req, res, 'student');
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/teacher/login', async (req, res) => {
  try {
    await loginUser(req, res, 'teacher');
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
