import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function MyDuties() {
  const { user, logout } = useAuth();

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
              Logged in as: <strong className="text-white">{user?.name}</strong> (Faculty)
            </span>
            <Link to="/leaves" className="btn btn-secondary-premium py-1.5 px-3 small d-flex align-items-center gap-2">
              <i className="bi bi-calendar-x"></i>
              <span>Leave Management</span>
            </Link>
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
            <div className="glass-card p-4 mb-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <span className="badge bg-primary bg-opacity-10 border border-primary border-opacity-20 text-primary rounded-pill px-3 py-1.5 mb-2 d-inline-block small">
                    <span className="status-dot online me-1"></span> Faculty Portal Active
                  </span>
                  <h1 className="brand-font display-6 text-gradient fw-bold mb-1">My Invigilation Schedule</h1>
                  <p className="text-secondary mb-0">Welcome, {user?.name}. Here are your assigned academic duties and slot statuses.</p>
                </div>
                <div className="bg-white bg-opacity-5 p-3 rounded-4 border border-white border-opacity-5">
                  <span className="text-secondary small d-block">Role Permissions</span>
                  <code className="text-gradient-purple-indigo fw-bold">{user?.role}</code>
                </div>
              </div>
            </div>
          </div>

          {/* Dummy Duties List */}
          <div className="col-lg-8">
            <div className="glass-card p-4">
              <h3 className="brand-font fs-5 mb-4">Upcoming Duties</h3>
              
              <div className="table-responsive">
                <table className="table table-dark table-hover border-secondary border-opacity-10 align-middle">
                  <thead>
                    <tr className="text-secondary">
                      <th scope="col" className="small">Exam / Course</th>
                      <th scope="col" className="small">Date & Time</th>
                      <th scope="col" className="small">Hall</th>
                      <th scope="col" className="small text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <div className="fw-semibold">Data Structures & Algorithms (CS301)</div>
                        <span className="text-secondary small font-monospace" style={{ fontSize: '11px' }}>Slot: Morning</span>
                      </td>
                      <td>Oct 12, 2026<br /><span className="text-secondary small">09:30 AM - 12:30 PM</span></td>
                      <td><span className="badge bg-secondary bg-opacity-30 text-light border border-secondary">Room 304</span></td>
                      <td className="text-end">
                        <button className="btn btn-secondary-premium py-1 px-2.5 small" onClick={() => alert('Swap Request coming in Module 5!')}>
                          Swap Duty
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <div className="fw-semibold">Introduction to Artificial Intelligence (AI402)</div>
                        <span className="text-secondary small font-monospace" style={{ fontSize: '11px' }}>Slot: Afternoon</span>
                      </td>
                      <td>Oct 15, 2026<br /><span className="text-secondary small">01:30 PM - 04:30 PM</span></td>
                      <td><span className="badge bg-secondary bg-opacity-30 text-light border border-secondary">Seminar Hall A</span></td>
                      <td className="text-end">
                        <button className="btn btn-secondary-premium py-1 px-2.5 small" onClick={() => alert('Swap Request coming in Module 5!')}>
                          Swap Duty
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Preferences and requests quick check */}
          <div className="col-lg-4">
            <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <h3 className="brand-font fs-5 mb-3">Scheduling Notes</h3>
                <p className="text-secondary small mb-3">
                  Your availability and scheduling limits are set by the Admin. You can view slot preferences and conflict logs here.
                </p>
                <div className="p-3 bg-white bg-opacity-5 border border-white border-opacity-5 rounded-4 mb-3">
                  <span className="text-secondary small d-block mb-1">Max Duties Limit</span>
                  <span className="fw-bold text-white">4 Assignments / Term</span>
                </div>
                <div className="p-3 bg-white bg-opacity-5 border border-white border-opacity-5 rounded-4">
                  <span className="text-secondary small d-block mb-1">Consecutive Days Guard</span>
                  <span className="fw-bold text-success"><i className="bi bi-shield-check"></i> Enabled</span>
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-top border-secondary border-opacity-10">
                <span className="text-secondary small">Need help with scheduling? <a href="mailto:admin@noclash.edu" className="text-gradient-purple-indigo text-decoration-none">Contact Admin</a></span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-top border-secondary border-opacity-10 py-4 position-relative z-1 bg-black bg-opacity-30">
        <div className="container text-center">
          <span className="text-secondary small">© 2026 noClash. Faculty Portal Protected Area.</span>
        </div>
      </footer>
    </div>
  );
}

export default MyDuties;
