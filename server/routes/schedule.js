const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Faculty = require('../models/Faculty');
const Room = require('../models/Room');
const Leave = require('../models/Leave');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/auth');

// Hardcoded academic holiday list (formatted YYYY-MM-DD)
const HOLIDAYS = [
  '2026-10-12', // Let's trigger a holiday conflict for seed testing!
  '2026-11-26',
  '2026-12-25'
];

// Helper: Normalize date to YYYY-MM-DD string
const toDateString = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  return d.toISOString().split('T')[0];
};

// Helper: Check if dates are consecutive days
const areDatesConsecutive = (d1, d2) => {
  const diffTime = Math.abs(new Date(d1) - new Date(d2));
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
};

// ==========================================
// FACULTY ENDPOINT
// ==========================================

// @route   GET /api/schedule/my-duties
// @desc    Get assignments for the logged-in faculty user
// @access  Private/Faculty
router.get('/my-duties', protect, authorizeRoles('faculty'), async (req, res) => {
  try {
    const duties = await Exam.find({ invigilatorId: req.user._id }).sort({ date: 1, time: 1 });
    res.status(200).json({
      success: true,
      count: duties.length,
      data: duties
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// ADMIN ENDPOINTS
// ==========================================

// @route   POST /api/schedule/clear
// @desc    Clear all invigilator and room assignments
// @access  Private/Admin
router.post('/clear', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    await Exam.updateMany({}, {
      invigilatorId: null,
      invigilatorName: null,
      roomId: null,
      roomNumber: null
    });
    res.status(200).json({
      success: true,
      message: 'Invigilation duty schedule cleared successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/schedule/generate
// @desc    Automate duty schedule generation using a greedy, balanced heuristic
// @access  Private/Admin
router.post('/generate', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    // 1. Clear previous assignments
    await Exam.updateMany({}, {
      invigilatorId: null,
      invigilatorName: null,
      roomId: null,
      roomNumber: null
    });

    // 2. Fetch data
    const exams = await Exam.find().sort({ date: 1, time: 1 });
    const rooms = await Room.find({ availability: true });
    const facultyList = await Faculty.find();
    
    // Fetch approved leaves
    const leaves = await Leave.find({ status: 'Approved' });
    const leavesMap = new Set(leaves.map(l => `${l.facultyId.toString()}_${toDateString(l.leaveDate)}`));

    // Map Faculty Profiles to User IDs
    const facultyUserMap = {};
    facultyList.forEach(f => {
      facultyUserMap[f.userId.toString()] = f;
    });

    // Keep track of assignments locally during loop
    const roomAssignments = {}; // key: "roomID_date_time", value: true
    const facultyAssignments = {}; // key: "userID_date_time", value: true
    const facultyDutyCounts = {}; // key: userID, value: count
    
    facultyList.forEach(f => {
      facultyDutyCounts[f.userId.toString()] = 0;
    });

    // 3. Heuristic Scheduling Loop
    for (const exam of exams) {
      const examDateStr = toDateString(exam.date);
      const slotKey = `${examDateStr}_${exam.time}`;

      // A. Allocate Room
      // Find rooms not already assigned in this slot, sorted by capacity (best fit)
      const availableRooms = rooms
        .filter(r => !roomAssignments[`${r._id.toString()}_${slotKey}`])
        .sort((a, b) => a.capacity - b.capacity);

      // Pick smallest room that fits the students
      let selectedRoom = availableRooms.find(r => r.capacity >= exam.numberOfStudents);
      if (!selectedRoom && availableRooms.length > 0) {
        // Fallback: Pick largest room available
        selectedRoom = availableRooms[availableRooms.length - 1];
      }

      // B. Allocate Faculty
      // Score each candidate
      let bestCandidate = null;
      let highestScore = -Infinity;

      for (const faculty of facultyList) {
        const userIdStr = faculty.userId.toString();
        const leaveKey = `${userIdStr}_${examDateStr}`;
        const assignmentKey = `${userIdStr}_${slotKey}`;

        // Hard constraints:
        // 1. Not on leave on this date
        if (leavesMap.has(leaveKey)) continue;
        // 2. Not already assigned in this slot
        if (facultyAssignments[assignmentKey]) continue;

        // Scoring rules:
        let score = 0;

        // Department Preference (+10)
        if (faculty.department === exam.department) {
          score += 10;
        }

        // Subject Preference (+5 if they do NOT teach it, to avoid subject conflict)
        if (!faculty.subjectsHandling.includes(exam.subject)) {
          score += 5;
        }

        // Workload Balancing: Penalize heavily for existing assignments
        const dutiesCount = facultyDutyCounts[userIdStr] || 0;
        score -= (dutiesCount * 12);

        // Consecutive days check (-5)
        let consecutiveDuty = false;
        for (const key in facultyAssignments) {
          if (key.startsWith(userIdStr)) {
            const assignedDate = key.split('_')[1];
            if (areDatesConsecutive(assignedDate, examDateStr)) {
              consecutiveDuty = true;
              break;
            }
          }
        }
        if (consecutiveDuty) score -= 5;

        // Select highest score
        if (score > highestScore) {
          highestScore = score;
          bestCandidate = faculty;
        }
      }

      // Save assignments
      if (selectedRoom) {
        exam.roomId = selectedRoom._id;
        exam.roomNumber = selectedRoom.roomNumber;
        roomAssignments[`${selectedRoom._id.toString()}_${slotKey}`] = true;
      }

      if (bestCandidate) {
        exam.invigilatorId = bestCandidate.userId;
        exam.invigilatorName = bestCandidate.name;
        facultyAssignments[`${bestCandidate.userId.toString()}_${slotKey}`] = true;
        facultyDutyCounts[bestCandidate.userId.toString()] += 1;
      }

      await exam.save();
    }

    res.status(200).json({
      success: true,
      message: 'Duty schedule generated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/schedule/check
// @desc    Run Rule-Based Decision Engine and identify schedule conflicts
// @access  Private/Admin
router.get('/check', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const exams = await Exam.find();
    const facultyList = await Faculty.find();
    const rooms = await Room.find({ availability: true });
    
    // Approved leaves mapping
    const leaves = await Leave.find({ status: 'Approved' });
    const leavesMap = new Set(leaves.map(l => `${l.facultyId.toString()}_${toDateString(l.leaveDate)}`));

    // Faculty department/subjects map
    const facultyMap = {};
    const facultyDutyCounts = {};
    facultyList.forEach(f => {
      facultyMap[f.userId.toString()] = f;
      facultyDutyCounts[f.userId.toString()] = 0;
    });

    // Precalculate total workloads
    exams.forEach(e => {
      if (e.invigilatorId) {
        const uid = e.invigilatorId.toString();
        facultyDutyCounts[uid] = (facultyDutyCounts[uid] || 0) + 1;
      }
    });

    const conflicts = [];

    // Evaluate conflicts for each exam
    for (const exam of exams) {
      const examDateStr = toDateString(exam.date);
      const slotKey = `${examDateStr}_${exam.time}`;

      // Skip checking if no assignments exist
      if (!exam.invigilatorId && !exam.roomId) continue;

      // 1. Holiday Detection (Hard Conflict - Red)
      if (HOLIDAYS.includes(examDateStr)) {
        conflicts.push({
          examId: exam._id,
          examSubject: exam.subject,
          examDate: exam.date,
          examTime: exam.time,
          assignedFacultyName: exam.invigilatorName || 'None',
          assignedRoomNumber: exam.roomNumber || 'None',
          conflictType: 'Holiday Detection',
          severity: 'red',
          reason: `Exam is scheduled on a national/institutional holiday (${examDateStr}).`
        });
      }

      // If room is assigned
      if (exam.roomId) {
        const roomObj = rooms.find(r => r._id.toString() === exam.roomId.toString());
        
        // 2. Room Capacity Conflict (Hard Conflict - Red)
        if (roomObj && roomObj.capacity < exam.numberOfStudents) {
          conflicts.push({
            examId: exam._id,
            examSubject: exam.subject,
            examDate: exam.date,
            examTime: exam.time,
            assignedFacultyName: exam.invigilatorName || 'None',
            assignedRoomNumber: exam.roomNumber,
            conflictType: 'Room Capacity Conflict',
            severity: 'red',
            reason: `Hall ${exam.roomNumber} has capacity of ${roomObj.capacity} but exam has ${exam.numberOfStudents} students.`
          });
        }

        // 3. Time Clash (Room double booking) (Hard Conflict - Red)
        const roomClash = exams.find(e => 
          e._id.toString() !== exam._id.toString() &&
          e.roomId &&
          e.roomId.toString() === exam.roomId.toString() &&
          toDateString(e.date) === examDateStr &&
          e.time === exam.time
        );
        if (roomClash) {
          conflicts.push({
            examId: exam._id,
            examSubject: exam.subject,
            examDate: exam.date,
            examTime: exam.time,
            assignedFacultyName: exam.invigilatorName || 'None',
            assignedRoomNumber: exam.roomNumber,
            conflictType: 'Time Clash',
            severity: 'red',
            reason: `Room ${exam.roomNumber} is double-booked for both "${exam.subject}" and "${roomClash.subject}".`
          });
        }
      }

      // If faculty is assigned
      if (exam.invigilatorId) {
        const facIdStr = exam.invigilatorId.toString();
        const facObj = facultyMap[facIdStr];

        if (facObj) {
          // 4. Double Booking (Hard Conflict - Red)
          const doubleBooked = exams.find(e => 
            e._id.toString() !== exam._id.toString() &&
            e.invigilatorId &&
            e.invigilatorId.toString() === facIdStr &&
            toDateString(e.date) === examDateStr &&
            e.time === exam.time
          );
          if (doubleBooked) {
            conflicts.push({
              examId: exam._id,
              examSubject: exam.subject,
              examDate: exam.date,
              examTime: exam.time,
              assignedFacultyName: exam.invigilatorName,
              assignedRoomNumber: exam.roomNumber || 'None',
              conflictType: 'Double Booking',
              severity: 'red',
              reason: `Faculty ${exam.invigilatorName} is double-booked in this slot for both "${exam.subject}" and "${doubleBooked.subject}".`
            });
          }

          // 5. Leave Conflict (Hard Conflict - Red)
          const leaveKey = `${facIdStr}_${examDateStr}`;
          if (leavesMap.has(leaveKey)) {
            conflicts.push({
              examId: exam._id,
              examSubject: exam.subject,
              examDate: exam.date,
              examTime: exam.time,
              assignedFacultyName: exam.invigilatorName,
              assignedRoomNumber: exam.roomNumber || 'None',
              conflictType: 'Leave Conflict',
              severity: 'red',
              reason: `Faculty ${exam.invigilatorName} is on approved leave on ${examDateStr}.`
            });
          }

          // 6. Subject Conflict (Soft Conflict - Yellow)
          if (facObj.subjectsHandling.includes(exam.subject)) {
            conflicts.push({
              examId: exam._id,
              examSubject: exam.subject,
              examDate: exam.date,
              examTime: exam.time,
              assignedFacultyName: exam.invigilatorName,
              assignedRoomNumber: exam.roomNumber || 'None',
              conflictType: 'Subject Conflict',
              severity: 'yellow',
              reason: `Faculty ${exam.invigilatorName} teaches "${exam.subject}". They should ideally not invigilate this subject.`
            });
          }

          // 7. Workload Imbalance (Soft Conflict - Yellow)
          const dutyCount = facultyDutyCounts[facIdStr] || 0;
          if (dutyCount > 3) {
            conflicts.push({
              examId: exam._id,
              examSubject: exam.subject,
              examDate: exam.date,
              examTime: exam.time,
              assignedFacultyName: exam.invigilatorName,
              assignedRoomNumber: exam.roomNumber || 'None',
              conflictType: 'Workload Imbalance',
              severity: 'yellow',
              reason: `Faculty ${exam.invigilatorName} has a heavy workload (${dutyCount} duties assigned).`
            });
          }

          // 8. Continuous Duty (Soft Conflict - Yellow)
          let hasConsecutive = false;
          exams.forEach(e => {
            if (
              e._id.toString() !== exam._id.toString() &&
              e.invigilatorId &&
              e.invigilatorId.toString() === facIdStr &&
              areDatesConsecutive(e.date, exam.date)
            ) {
              hasConsecutive = true;
            }
          });
          if (hasConsecutive) {
            conflicts.push({
              examId: exam._id,
              examSubject: exam.subject,
              examDate: exam.date,
              examTime: exam.time,
              assignedFacultyName: exam.invigilatorName,
              assignedRoomNumber: exam.roomNumber || 'None',
              conflictType: 'Continuous Duty Detection',
              severity: 'yellow',
              reason: `Faculty ${exam.invigilatorName} has invigilation duties scheduled on consecutive days.`
            });
          }

          // 9. Department Rule Validation (Soft Conflict - Yellow)
          if (facObj.department !== exam.department) {
            conflicts.push({
              examId: exam._id,
              examSubject: exam.subject,
              examDate: exam.date,
              examTime: exam.time,
              assignedFacultyName: exam.invigilatorName,
              assignedRoomNumber: exam.roomNumber || 'None',
              conflictType: 'Department Rule Validation',
              severity: 'yellow',
              reason: `Faculty ${exam.invigilatorName} is from "${facObj.department}" department, but exam belongs to "${exam.department}".`
            });
          }
        }
      }
    }

    // Generate Scored Suggested Replacements for each conflict
    for (const conflict of conflicts) {
      let bestReplacement = null;
      let highestScore = -Infinity;
      let justification = '';

      for (const faculty of facultyList) {
        const userIdStr = faculty.userId.toString();
        const leaveKey = `${userIdStr}_${toDateString(conflict.examDate)}`;
        const slotKey = `${toDateString(conflict.examDate)}_${conflict.examTime}`;

        // Exclude currently assigned faculty
        if (conflict.assignedFacultyId && conflict.assignedFacultyId.toString() === userIdStr) continue;

        // Check Hard Constraints
        // 1. Not on leave
        if (leavesMap.has(leaveKey)) continue;

        // 2. Not already assigned in this slot
        const isDoubleBooked = exams.some(e => 
          e.invigilatorId &&
          e.invigilatorId.toString() === userIdStr &&
          toDateString(e.date) === toDateString(conflict.examDate) &&
          e.time === conflict.examTime
        );
        if (isDoubleBooked) continue;

        // Heuristic scoring:
        let score = 0;
        let reasons = ['Available', 'no time clash', 'not on leave'];

        // Same department (+10)
        if (faculty.department === conflict.examSubject) { // Or matches exam.department
          // Wait, department match should match exam department.
          // Fetch the actual exam details to compare
          const originalExam = exams.find(e => e._id.toString() === conflict.examId.toString());
          if (originalExam && faculty.department === originalExam.department) {
            score += 10;
            reasons.push(`same department (${faculty.department})`);
          }
        }

        // Doesn't teach subject (+5)
        if (!faculty.subjectsHandling.includes(conflict.examSubject)) {
          score += 5;
          reasons.push('no subject conflict');
        }

        // Workload check
        const dutiesCount = facultyDutyCounts[userIdStr] || 0;
        score -= (dutiesCount * 5); // penalty for workload
        if (dutiesCount <= 2) {
          reasons.push(`balanced workload (${dutiesCount} duties)`);
        }

        // Check consecutive duties
        let consecutiveDuty = false;
        for (const e of exams) {
          if (
            e.invigilatorId &&
            e.invigilatorId.toString() === userIdStr &&
            areDatesConsecutive(e.date, conflict.examDate)
          ) {
            consecutiveDuty = true;
            break;
          }
        }
        if (consecutiveDuty) {
          score -= 5;
        } else {
          reasons.push('no consecutive duties');
        }

        if (score > highestScore) {
          highestScore = score;
          bestReplacement = faculty;
          justification = reasons.join(', ');
        }
      }

      if (bestReplacement) {
        conflict.suggestedReplacement = {
          _id: bestReplacement.userId,
          name: bestReplacement.name,
          department: bestReplacement.department,
          workload: facultyDutyCounts[bestReplacement.userId.toString()] || 0
        };
        conflict.justification = justification;
      } else {
        conflict.suggestedReplacement = null;
        conflict.justification = 'No qualified replacement candidates available.';
      }
    }

    res.status(200).json({
      success: true,
      conflictsCount: conflicts.length,
      data: conflicts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/schedule/accept-suggestion
// @desc    Commit suggestion and replace assigned faculty with replacement
// @access  Private/Admin
router.post('/accept-suggestion', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const { examId, replacementFacultyId } = req.body;

    if (!examId || !replacementFacultyId) {
      return res.status(400).json({
        success: false,
        message: 'Exam ID and Replacement Faculty User ID are required.'
      });
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    const replacement = await Faculty.findOne({ userId: replacementFacultyId });
    if (!replacement) {
      return res.status(404).json({ success: false, message: 'Replacement faculty profile not found' });
    }

    // Update assignment
    exam.invigilatorId = replacement.userId;
    exam.invigilatorName = replacement.name;
    await exam.save();

    res.status(200).json({
      success: true,
      message: `Successfully replaced invigilator with ${replacement.name}`,
      data: exam
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
