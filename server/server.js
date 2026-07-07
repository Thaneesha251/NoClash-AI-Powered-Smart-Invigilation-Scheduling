const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const facultyRoutes = require('./routes/faculty');
const examRoutes = require('./routes/exam');
const roomRoutes = require('./routes/room');
const leaveRoutes = require('./routes/leave');
const adminLeaveRoutes = require('./routes/adminLeave');
const scheduleRoutes = require('./routes/schedule');
const dashboardRoutes = require('./routes/dashboard');
const seedDatabase = require('./config/seed');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());

// MongoDB connection status tracker
let dbConnectionStatus = 'Disconnected';

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/noclash')
  .then(() => {
    dbConnectionStatus = 'Connected';
    console.log('MongoDB successfully connected.');
    seedDatabase(); // Seed demo accounts
  })
  .catch((err) => {
    dbConnectionStatus = 'Error: ' + err.message;
    console.error('MongoDB connection error:', err);
  });

// Listen to Mongoose connection events
mongoose.connection.on('disconnected', () => {
  dbConnectionStatus = 'Disconnected';
});
mongoose.connection.on('reconnected', () => {
  dbConnectionStatus = 'Connected';
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/exam', examRoutes);
app.use('/api/room', roomRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/admin/leaves', adminLeaveRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health-check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'UP',
    database: dbConnectionStatus,
    timestamp: new Date(),
    uptime: process.uptime(),
    projectName: 'noClash'
  });
});

// Default root route
app.get('/', (req, res) => {
  res.send('noClash API is running. Access health check at /api/health');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
