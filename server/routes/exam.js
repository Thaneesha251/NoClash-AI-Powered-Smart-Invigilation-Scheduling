const express = require('express');
const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Middleware to validate MongoDB ObjectId
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid resource ID format' });
  }
  next();
};

// Apply protect & admin-only role checks to all routes
router.use(protect);
router.use(authorizeRoles('admin'));

// @route   GET /api/exam
// @desc    Get all exams with search, filter, and sort options
// @access  Private/Admin
router.get('/', async (req, res) => {
  try {
    const query = {};

    // Filter by department
    if (req.query.department) {
      query.department = req.query.department;
    }

    // Search by subject name
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.subject = searchRegex;
    }

    // Build sorting query (default is date ascending)
    let sortQuery = { date: 1 };
    if (req.query.sort) {
      if (req.query.sort === 'date_asc') {
        sortQuery = { date: 1 };
      } else if (req.query.sort === 'date_desc') {
        sortQuery = { date: -1 };
      }
    }

    const exams = await Exam.find(query).sort(sortQuery);

    res.status(200).json({
      success: true,
      count: exams.length,
      data: exams
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/exam/:id
// @desc    Get single exam details
// @access  Private/Admin
router.get('/:id', validateObjectId, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }
    res.status(200).json({ success: true, data: exam });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/exam
// @desc    Create a new exam slot
// @access  Private/Admin
router.post('/', async (req, res) => {
  const { subject, semester, date, time, duration, department, numberOfStudents } = req.body;

  try {
    const exam = await Exam.create({
      subject,
      semester,
      date,
      time,
      duration,
      department,
      numberOfStudents
    });

    res.status(201).json({ success: true, data: exam });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/exam/:id
// @desc    Update exam slot details
// @access  Private/Admin
router.put('/:id', validateObjectId, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    res.status(200).json({ success: true, data: exam });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/exam/:id
// @desc    Delete exam slot
// @access  Private/Admin
router.delete('/:id', validateObjectId, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);

    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    res.status(200).json({ success: true, message: 'Exam deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
