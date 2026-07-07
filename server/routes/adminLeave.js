const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const { protect, authorizeRoles } = require('../middleware/auth');

// Apply protection and check for admin role for all routes under this router
router.use(protect);
router.use(authorizeRoles('admin'));

// @route   GET /api/admin/leaves
// @desc    Get all leave requests with sorting, filtering, and pagination
// @access  Private/Admin
router.get('/', async (req, res) => {
  try {
    const query = {};

    // 1. Filtering by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    // 2. Filtering by faculty (supports regex search on name OR exact match on facultyId)
    if (req.query.faculty) {
      const facultySearch = req.query.faculty.trim();
      const mongoose = require('mongoose');
      
      // If it is a valid ObjectId, search by facultyId field. Otherwise, do regex name search.
      if (mongoose.Types.ObjectId.isValid(facultySearch)) {
        query.facultyId = facultySearch;
      } else {
        query.facultyName = { $regex: facultySearch, $options: 'i' };
      }
    }

    // 3. Pagination Setup
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // 4. Query Database (Sort newest first)
    const total = await Leave.countDocuments(query);
    const leaves = await Leave.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const pages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      count: leaves.length,
      total,
      pages,
      currentPage: page,
      data: leaves
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PATCH /api/admin/leaves/:id
// @desc    Update status of a leave request
// @access  Private/Admin
router.patch('/:id', async (req, res) => {
  try {
    const { status } = req.body;

    // Validate status values
    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value. Allowed: Pending, Approved, Rejected'
      });
    }

    // Find and update the leave request
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    leave.status = status;
    const updatedLeave = await leave.save();

    res.status(200).json({
      success: true,
      data: updatedLeave
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
