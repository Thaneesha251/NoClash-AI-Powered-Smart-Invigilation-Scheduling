const express = require('express');
const mongoose = require('mongoose');
const Faculty = require('../models/Faculty');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Middleware to validate MongoDB ObjectId
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid resource ID format' });
  }
  next();
};

// Apply protect & admin-only role checking to all routes
router.use(protect);
router.use(authorizeRoles('admin'));

// @route   GET /api/faculty
// @desc    Get all faculty with pagination, filtering & search
// @access  Private/Admin
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const query = {};

    // Filter by department
    if (req.query.department) {
      query.department = req.query.department;
    }

    // Search by name, email, or facultyId
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { facultyId: searchRegex }
      ];
    }

    const total = await Faculty.countDocuments(query);
    const facultyList = await Faculty.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const pages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: facultyList.length,
      total,
      pages,
      currentPage: page,
      data: facultyList
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/faculty/:id
// @desc    Get single faculty profile
// @access  Private/Admin
router.get('/:id', validateObjectId, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    }
    res.status(200).json({ success: true, data: faculty });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/faculty
// @desc    Create new faculty profile and associated login account
// @access  Private/Admin
router.post('/', async (req, res) => {
  const { facultyId, name, department, designation, experience, subjectsHandling, email, phone } = req.body;

  try {
    // Check if facultyId or email already exists in Faculty model
    const facultyIdExists = await Faculty.findOne({ facultyId });
    if (facultyIdExists) {
      return res.status(400).json({ success: false, message: 'Faculty ID already exists' });
    }

    const emailExistsInFaculty = await Faculty.findOne({ email });
    if (emailExistsInFaculty) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Check if email already exists in User model
    const emailExistsInUser = await User.findOne({ email });
    if (emailExistsInUser) {
      return res.status(400).json({ success: false, message: 'User account with this email already exists' });
    }

    // 1. Create the associated User login account
    const user = await User.create({
      name,
      email,
      password: 'Welcome@123', // Default temporary password
      role: 'faculty'
    });

    // 2. Create the Faculty profile referencing the User ID
    try {
      const faculty = await Faculty.create({
        userId: user._id,
        facultyId,
        name,
        department,
        designation,
        experience,
        subjectsHandling,
        email,
        phone
      });

      res.status(201).json({ success: true, data: faculty });
    } catch (facError) {
      // Rollback user creation if faculty creation fails
      await User.findByIdAndDelete(user._id);
      throw facError;
    }
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/faculty/:id
// @desc    Update faculty profile and associated login profile
// @access  Private/Admin
router.put('/:id', validateObjectId, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    }

    // Check email uniqueness if email is changed
    if (req.body.email && req.body.email.toLowerCase() !== faculty.email.toLowerCase()) {
      const emailExists = await Faculty.findOne({ email: req.body.email });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email already in use by another faculty' });
      }
      
      const userEmailExists = await User.findOne({ email: req.body.email });
      if (userEmailExists && userEmailExists._id.toString() !== faculty.userId.toString()) {
        return res.status(400).json({ success: false, message: 'Email already in use by another user' });
      }
    }

    // Check facultyId uniqueness if it is changed
    if (req.body.facultyId && req.body.facultyId.toUpperCase() !== faculty.facultyId.toUpperCase()) {
      const idExists = await Faculty.findOne({ facultyId: req.body.facultyId });
      if (idExists) {
        return res.status(400).json({ success: false, message: 'Faculty ID already in use' });
      }
    }

    // Update Faculty document
    const updatedFaculty = await Faculty.findByIdAndUpdate(
      req.params.id,
      {
        facultyId: req.body.facultyId,
        name: req.body.name,
        department: req.body.department,
        designation: req.body.designation,
        experience: req.body.experience,
        subjectsHandling: req.body.subjectsHandling,
        email: req.body.email,
        phone: req.body.phone
      },
      { new: true, runValidators: true }
    );

    // Sync updates to corresponding User account
    await User.findByIdAndUpdate(faculty.userId, {
      name: req.body.name || faculty.name,
      email: req.body.email || faculty.email
    });

    res.status(200).json({ success: true, data: updatedFaculty });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/faculty/:id
// @desc    Delete faculty profile and associated login account
// @access  Private/Admin
router.delete('/:id', validateObjectId, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    }

    // Delete corresponding User account
    await User.findByIdAndDelete(faculty.userId);

    // Delete Faculty profile
    await Faculty.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Faculty profile and login account deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
