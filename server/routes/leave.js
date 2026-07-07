const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const { protect, authorizeRoles } = require('../middleware/auth');

// ==========================================
// FACULTY ENDPOINTS
// ==========================================

// @route   POST /api/leaves
// @desc    Apply for a leave (Faculty only)
// @access  Private/Faculty
router.post('/', protect, authorizeRoles('faculty'), async (req, res) => {
  try {
    const { leaveDate, reason } = req.body;

    if (!leaveDate) {
      return res.status(400).json({ success: false, message: 'Leave date is required' });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Reason for leave is required' });
    }

    const parsedDate = new Date(leaveDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid leave date format' });
    }

    // Prevent past dates (normalize to start of today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (parsedDate < today) {
      return res.status(400).json({ success: false, message: 'Leave date cannot be in the past' });
    }

    const leave = await Leave.create({
      facultyId: req.user._id,
      facultyName: req.user.name,
      leaveDate: parsedDate,
      reason: reason.trim(),
      status: 'Pending'
    });

    res.status(201).json({ success: true, data: leave });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/leaves/my
// @desc    Get leave requests of logged-in faculty
// @access  Private/Faculty
router.get('/my', protect, authorizeRoles('faculty'), async (req, res) => {
  try {
    const leaves = await Leave.find({ facultyId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: leaves.length, data: leaves });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

