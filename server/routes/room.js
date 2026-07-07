const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Room = require('../models/Room');
const { protect, authorizeRoles } = require('../middleware/auth');

// Middleware to validate MongoDB ObjectId
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid resource ID format' });
  }
  next();
};

// Protect all routes - Admin only
router.use(protect);
router.use(authorizeRoles('admin'));

// @route   GET /api/room
// @desc    Get all rooms with search & filtering
// @access  Private/Admin
router.get('/', async (req, res) => {
  try {
    const query = {};

    // Search by roomNumber
    if (req.query.search) {
      query.roomNumber = { $regex: req.query.search, $options: 'i' };
    }

    // Filter by building
    if (req.query.building) {
      query.building = req.query.building;
    }

    // Filter by availability
    if (req.query.availability) {
      query.availability = req.query.availability === 'true';
    }

    // Filter by floor
    if (req.query.floor) {
      query.floor = parseInt(req.query.floor, 10);
    }

    const rooms = await Room.find(query).sort({ roomNumber: 1 });

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/room/:id
// @desc    Get single room
// @access  Private/Admin
router.get('/:id', validateObjectId, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    res.status(200).json({ success: true, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/room
// @desc    Create new room
// @access  Private/Admin
router.post('/', async (req, res) => {
  try {
    const { roomNumber, capacity, building, floor, availability } = req.body;

    // Check if room number already exists
    const existingRoom = await Room.findOne({ roomNumber: roomNumber.trim() });
    if (existingRoom) {
      return res.status(400).json({ 
        success: false, 
        message: `Room number '${roomNumber}' is already registered.` 
      });
    }

    const room = await Room.create({
      roomNumber: roomNumber.trim(),
      capacity: parseInt(capacity, 10),
      building: building.trim(),
      floor: parseInt(floor, 10),
      availability: availability !== undefined ? availability : true
    });

    res.status(201).json({ success: true, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/room/:id
// @desc    Update room details
// @access  Private/Admin
router.put('/:id', validateObjectId, async (req, res) => {
  try {
    const { roomNumber, capacity, building, floor, availability } = req.body;

    let room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    // If changing room number, check uniqueness
    if (roomNumber && roomNumber.trim() !== room.roomNumber) {
      const existingRoom = await Room.findOne({ roomNumber: roomNumber.trim() });
      if (existingRoom) {
        return res.status(400).json({ 
          success: false, 
          message: `Room number '${roomNumber}' is already registered.` 
        });
      }
      room.roomNumber = roomNumber.trim();
    }

    if (capacity !== undefined) room.capacity = parseInt(capacity, 10);
    if (building) room.building = building.trim();
    if (floor !== undefined) room.floor = parseInt(floor, 10);
    if (availability !== undefined) room.availability = availability;

    await room.save();

    res.status(200).json({ success: true, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/room/:id
// @desc    Delete room
// @access  Private/Admin
router.delete('/:id', validateObjectId, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    await Room.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
