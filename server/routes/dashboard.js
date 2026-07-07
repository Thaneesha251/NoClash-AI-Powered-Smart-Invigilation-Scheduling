const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');
const Leave = require('../models/Leave');
const { protect, authorizeRoles } = require('../middleware/auth');
const { detectConflicts, toDateString } = require('../utils/conflictChecker');

// Protect all routes
router.use(protect);
router.use(authorizeRoles('admin'));

// @route   GET /api/dashboard/stats
// @desc    Get live administrative overview statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    const totalFaculty = await Faculty.countDocuments();
    const totalExams = await Exam.countDocuments();
    const availableRooms = await Room.countDocuments({ availability: true });
    
    // Today's Exams count (normalized range)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const todaysExams = await Exam.countDocuments({
      date: { $gte: todayStart, $lt: todayEnd }
    });

    // Generated Duties (Exams with assigned faculty)
    const generatedDuties = await Exam.countDocuments({
      invigilatorId: { $ne: null }
    });

    // Conflicts count
    const exams = await Exam.find();
    const facultyList = await Faculty.find();
    const rooms = await Room.find({ availability: true });
    const leaves = await Leave.find({ status: 'Approved' });
    const conflicts = detectConflicts(exams, facultyList, rooms, leaves);
    const conflictsFound = conflicts.length;

    // Pending Leaves Requests
    const pendingLeaveRequests = await Leave.countDocuments({ status: 'Pending' });

    res.status(200).json({
      success: true,
      data: {
        totalFaculty,
        totalExams,
        availableRooms,
        todaysExams,
        generatedDuties,
        conflictsFound,
        pendingLeaveRequests
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/dashboard/workload
// @desc    Get faculty duty workload distribution
// @access  Private/Admin
router.get('/workload', async (req, res) => {
  try {
    // Fetch all faculty profiles first to include 0-duty members
    const facultyList = await Faculty.find({}, 'name');
    const workloadMap = {};
    facultyList.forEach(f => {
      workloadMap[f.name] = 0;
    });

    // Aggregate duties
    const workloadAgg = await Exam.aggregate([
      { $match: { invigilatorId: { $ne: null } } },
      { $group: { _id: "$invigilatorName", count: { $sum: 1 } } }
    ]);

    workloadAgg.forEach(w => {
      if (w._id && workloadMap[w._id] !== undefined) {
        workloadMap[w._id] = w.count;
      } else if (w._id) {
        workloadMap[w._id] = w.count; // Fallback
      }
    });

    // Format for Chart.js
    const data = Object.keys(workloadMap).map(name => ({
      facultyName: name,
      duties: workloadMap[name]
    })).sort((a, b) => b.duties - a.duties);

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/dashboard/departments
// @desc    Get duties count grouped by department
// @access  Private/Admin
router.get('/departments', async (req, res) => {
  try {
    const data = await Exam.aggregate([
      { $match: { invigilatorId: { $ne: null } } },
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $project: { department: "$_id", count: 1, _id: 0 } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/dashboard/monthly
// @desc    Get monthly exam frequency stats
// @access  Private/Admin
router.get('/monthly', async (req, res) => {
  try {
    const monthlyStats = await Exam.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Format: month name representation
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const data = monthlyStats.map(stat => {
      const mIndex = stat._id.month - 1;
      return {
        label: `${monthNames[mIndex]} ${stat._id.year}`,
        count: stat.count,
        year: stat._id.year,
        month: stat._id.month
      };
    });

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/dashboard/conflicts
// @desc    Get conflicts trend count over exam dates
// @access  Private/Admin
router.get('/conflicts', async (req, res) => {
  try {
    const exams = await Exam.find();
    const facultyList = await Faculty.find();
    const rooms = await Room.find({ availability: true });
    const leaves = await Leave.find({ status: 'Approved' });

    // Compute conflict logs dynamically
    const conflicts = detectConflicts(exams, facultyList, rooms, leaves);

    // Group conflicts count by exam date
    const dateMap = {};
    conflicts.forEach(c => {
      const dStr = toDateString(c.examDate);
      dateMap[dStr] = (dateMap[dStr] || 0) + 1;
    });

    // Format for Chart.js trend line
    const data = Object.keys(dateMap).map(dStr => ({
      date: dStr,
      conflictsCount: dateMap[dStr]
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
