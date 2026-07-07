const HOLIDAYS = [
  '2026-10-12',
  '2026-11-26',
  '2026-12-25'
];

const toDateString = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  return d.toISOString().split('T')[0];
};

const areDatesConsecutive = (d1, d2) => {
  const diffTime = Math.abs(new Date(d1) - new Date(d2));
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
};

/**
 * Detect conflicts in the schedule
 * @param {Array} exams 
 * @param {Array} facultyList 
 * @param {Array} rooms 
 * @param {Array} leaves 
 * @returns {Array} List of conflicts
 */
const detectConflicts = (exams, facultyList, rooms, leaves) => {
  // Approved leaves mapping
  const leavesMap = new Set(leaves.map(l => `${l.facultyId.toString()}_${toDateString(l.leaveDate)}`));

  // Faculty map and workloads count
  const facultyMap = {};
  const facultyDutyCounts = {};
  facultyList.forEach(f => {
    facultyMap[f.userId.toString()] = f;
    facultyDutyCounts[f.userId.toString()] = 0;
  });

  // Count workloads
  exams.forEach(e => {
    if (e.invigilatorId) {
      const uid = e.invigilatorId.toString();
      facultyDutyCounts[uid] = (facultyDutyCounts[uid] || 0) + 1;
    }
  });

  const conflicts = [];

  for (const exam of exams) {
    const examDateStr = toDateString(exam.date);
    const slotKey = `${examDateStr}_${exam.time}`;

    if (!exam.invigilatorId && !exam.roomId) continue;

    // 1. Holiday Detection (Hard)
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
        reason: `Exam is scheduled on a holiday (${examDateStr}).`
      });
    }

    // Room Checks
    if (exam.roomId) {
      const roomObj = rooms.find(r => r._id.toString() === exam.roomId.toString());

      // 2. Room Capacity Conflict (Hard)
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

      // 3. Time Clash (Room double booking) (Hard)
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

    // Faculty Checks
    if (exam.invigilatorId) {
      const facIdStr = exam.invigilatorId.toString();
      const facObj = facultyMap[facIdStr];

      if (facObj) {
        // 4. Double Booking (Hard)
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

        // 5. Leave Conflict (Hard)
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

        // 6. Subject Conflict (Soft)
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

        // 7. Workload Imbalance (Soft)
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

        // 8. Continuous Duty (Soft)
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

        // 9. Department Rule Validation (Soft)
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

  return conflicts;
};

module.exports = {
  detectConflicts,
  toDateString,
  areDatesConsecutive,
  HOLIDAYS
};
