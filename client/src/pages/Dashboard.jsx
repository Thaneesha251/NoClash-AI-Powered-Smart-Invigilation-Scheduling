import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { user, logout } = useAuth();
  const [totalFaculty, setTotalFaculty] = useState('...');
  const [totalExams, setTotalExams] = useState('...');
  const [totalRooms, setTotalRooms] = useState('...');
  const [totalLeaves, setTotalLeaves] = useState('...');
  const [totalConflicts, setTotalConflicts] = useState('...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const facRes = await axios.get('/api/faculty');
        if (facRes.data && facRes.data.success) {
          setTotalFaculty(facRes.data.total);
        }

        const examRes = await axios.get('/api/exam');
        if (examRes.data && examRes.data.success) {
          setTotalExams(examRes.data.count);
        }

        const roomRes = await axios.get('/api/room');
        if (roomRes.data && roomRes.data.success) {
          setTotalRooms(roomRes.data.count);
        }

        const leaveRes = await axios.get('/api/admin/leaves');
        if (leaveRes.data && leaveRes.data.success) {
          setTotalLeaves(leaveRes.data.total);
        }

        const conflictRes = await axios.get('/api/schedule/check');
        if (conflictRes.data && conflictRes.data.success) {
          setTotalConflicts(conflictRes.data.data.length);
        }
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setTotalFaculty('N/A');
        setTotalExams('N/A');
        setTotalRooms('N/A');
        setTotalLeaves('N/A');
        setTotalConflicts('N/A');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="position-relative min-vh-100 d-flex flex-column justify-content-between overflow-hidden">
      {/* Decorative background orbs */}
      <div className="glow-orb-1"></div>
      <div className="glow-orb-2"></div>

      {/* Navigation bar */}
      <nav className="navbar navbar-expand-lg navbar-dark border-bottom border-secondary border-opacity-10 py-3 position-relative z-1">
        <div className="container">
          <span className="navbar-brand d-flex align-items-center gap-2 brand-font fs-4">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </span>
          
          <div className="d-flex align-items-center gap-3">
            <span className="text-secondary small d-none d-md-inline-block">
              Logged in as: <strong className="text-white">{user?.name}</strong> (Admin)
            </span>
            <button className="btn btn-secondary-premium py-1.5 px-3 small d-flex align-items-center gap-2" onClick={logout}>
              <i className="bi bi-box-arrow-right"></i>
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Content Area */}
      <main className="container my-auto py-5 position-relative z-1">
        <div className="row g-4">
          <div className="col-12">
            <div className="glass-card p-4 mb-2">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <span className="badge bg-success bg-opacity-10 border border-success border-opacity-20 text-success rounded-pill px-3 py-1.5 mb-2 d-inline-block small">
                    <span className="status-dot online me-1"></span> Protected Route Active
                  </span>
                  <h1 className="brand-font display-6 text-gradient fw-bold mb-1">Admin Control Center</h1>
                  <p className="text-secondary mb-0">Welcome back, {user?.name}. You have access to all system scheduling models.</p>
                </div>
                <div className="bg-white bg-opacity-5 p-3 rounded-4 border border-white border-opacity-5">
                  <span className="text-secondary small d-block">Admin Role Key</span>
                  <code className="text-gradient-purple-indigo fw-bold">{user?.role}</code>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Grid */}
          <div className="col-md-3 col-sm-6">
            <div className="glass-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-secondary small">Scheduled Exams</span>
                <i className="bi bi-calendar-event text-gradient-purple-indigo fs-4"></i>
              </div>
              <h2 className="brand-font fw-bold mb-1">{totalExams} Active</h2>
              <span className="text-secondary small">Live database slots count</span>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="glass-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-secondary small">Faculty Pool</span>
                <i className="bi bi-people text-gradient-purple-indigo fs-4"></i>
              </div>
              <h2 className="brand-font fw-bold mb-1">{totalFaculty} Active</h2>
              <span className="text-secondary small">Live profile count</span>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="glass-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-secondary small">Exam Halls & Rooms</span>
                <i className="bi bi-door-open text-gradient-purple-indigo fs-4"></i>
              </div>
              <h2 className="brand-font fw-bold mb-1">{totalRooms} Active</h2>
              <span className="text-secondary small">Live rooms registry count</span>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="glass-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-secondary small">Leave Requests</span>
                <i className="bi bi-calendar-x text-gradient-purple-indigo fs-4"></i>
              </div>
              <h2 className="brand-font fw-bold mb-1">{totalLeaves} Active</h2>
              <span className="text-secondary small">Total submissions count</span>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="glass-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-secondary small">Conflict Warnings</span>
                <i className={`bi bi-exclamation-triangle ${totalConflicts > 0 ? 'text-danger' : 'text-warning'} fs-4`}></i>
              </div>
              <h2 className={`brand-font fw-bold mb-1 ${totalConflicts > 0 ? 'text-danger' : 'text-white'}`}>{totalConflicts} Detected</h2>
              {totalConflicts > 0 ? (
                <span className="text-danger small"><i className="bi bi-x-circle-fill"></i> Needs optimization</span>
              ) : (
                <span className="text-success small"><i className="bi bi-check-circle-fill"></i> Zero collisions</span>
              )}
            </div>
          </div>

          {/* Quick Management Links */}
          <div className="col-md-4 mt-4">
            <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <span className="p-2 bg-white bg-opacity-5 rounded-3 border border-white border-opacity-5 text-gradient-purple-indigo fs-4">
                    <i className="bi bi-people-fill"></i>
                  </span>
                  <h3 className="brand-font fs-5 mb-0">Faculty Directory</h3>
                </div>
                <p className="text-secondary small">
                  Configure Faculty IDs, designations, experience details, teaching departments, phone numbers, and handled subjects. Provisoning also manages credentials.
                </p>
              </div>
              <div className="mt-3">
                <Link to="/dashboard/faculty" className="btn btn-premium btn-sm w-100 text-center">
                  Open Faculty Directory
                </Link>
              </div>
            </div>
          </div>

          <div className="col-md-4 mt-4">
            <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <span className="p-2 bg-white bg-opacity-5 rounded-3 border border-white border-opacity-5 text-gradient-purple-indigo fs-4">
                    <i className="bi bi-calendar3-event"></i>
                  </span>
                  <h3 className="brand-font fs-5 mb-0">Exam Schedules</h3>
                </div>
                <p className="text-secondary small">
                  Set academic exam schedules, subjects, dates, slots, duration, and student sizes. These schedules will serve as the inputs for duty assignments.
                </p>
              </div>
              <div className="mt-3">
                <Link to="/dashboard/exams" className="btn btn-premium btn-sm w-100 text-center">
                  Open Exam Management
                </Link>
              </div>
            </div>
          </div>

          <div className="col-md-4 mt-4">
            <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <span className="p-2 bg-white bg-opacity-5 rounded-3 border border-white border-opacity-5 text-gradient-purple-indigo fs-4">
                    <i className="bi bi-door-open-fill"></i>
                  </span>
                  <h3 className="brand-font fs-5 mb-0">Room Management</h3>
                </div>
                <p className="text-secondary small">
                  Register college halls and rooms. Map physical student capacities, buildings, and floors. Disable unavailable rooms to prevent duty assignment.
                </p>
              </div>
              <div className="mt-3">
                <Link to="/dashboard/rooms" className="btn btn-premium btn-sm w-100 text-center">
                  Open Room Directory
                </Link>
              </div>
            </div>
          </div>

          <div className="col-md-4 mt-4">
            <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <span className="p-2 bg-white bg-opacity-5 rounded-3 border border-white border-opacity-5 text-gradient-purple-indigo fs-4">
                    <i className="bi bi-calendar-x-fill"></i>
                  </span>
                  <h3 className="brand-font fs-5 mb-0">Leave Requests</h3>
                </div>
                <p className="text-secondary small">
                  View and manage leave applications submitted by faculty. Approve or reject requests and keep track of faculty availability.
                </p>
              </div>
              <div className="mt-3">
                <Link to="/dashboard/leaves" className="btn btn-premium btn-sm w-100 text-center">
                  Open Leave Requests
                </Link>
              </div>
            </div>
          </div>

          <div className="col-md-4 mt-4">
            <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <span className="p-2 bg-white bg-opacity-5 rounded-3 border border-white border-opacity-5 text-gradient-purple-indigo fs-4">
                    <i className="bi bi-cpu-fill"></i>
                  </span>
                  <h3 className="brand-font fs-5 mb-0">AI Rule Engine</h3>
                </div>
                <p className="text-secondary small">
                  Analyze schedules for double-bookings, leaves, capacity limits, department mismatches, and accept automated replacement suggestions.
                </p>
              </div>
              <div className="mt-3">
                <Link to="/dashboard/schedule" className="btn btn-premium btn-sm w-100 text-center">
                  Open Decision Center
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-top border-secondary border-opacity-10 py-4 position-relative z-1 bg-black bg-opacity-30">
        <div className="container text-center">
          <span className="text-secondary small">© 2026 noClash. Admin Panel Protected Area.</span>
        </div>
      </footer>
    </div>
  );
}

export default Dashboard;
