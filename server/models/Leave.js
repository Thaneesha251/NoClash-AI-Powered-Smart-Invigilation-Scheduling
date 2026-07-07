const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema({
  facultyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Faculty User reference is required']
  },
  facultyName: {
    type: String,
    required: [true, 'Faculty name is required'],
    trim: true
  },
  leaveDate: {
    type: Date,
    required: [true, 'Leave date is required']
  },
  reason: {
    type: String,
    required: [true, 'Please specify the reason for leave'],
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Leave', LeaveSchema);
