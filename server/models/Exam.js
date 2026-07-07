const mongoose = require('mongoose');

const ExamSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: [true, 'Please add a subject name'],
    trim: true
  },
  semester: {
    type: String,
    required: [true, 'Please add a semester'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Please add the exam date']
  },
  time: {
    type: String,
    required: [true, 'Please add the exam time (slot)'],
    trim: true
  },
  duration: {
    type: Number,
    required: [true, 'Please add duration in hours'],
    min: [0.5, 'Duration cannot be less than 30 minutes']
  },
  department: {
    type: String,
    required: [true, 'Please specify the department'],
    trim: true
  },
  numberOfStudents: {
    type: Number,
    required: [true, 'Please specify the number of students'],
    min: [1, 'Number of students must be at least 1']
  },
  invigilatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  invigilatorName: {
    type: String,
    default: null
  },
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    default: null
  },
  roomNumber: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Exam', ExamSchema);
