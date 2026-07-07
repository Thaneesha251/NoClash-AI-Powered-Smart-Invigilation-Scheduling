import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function MyDuties() {
  const { user, logout } = useAuth();
  const [duties, setDuties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDuties = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get('/api/schedule/my-duties');
        if (response.data && response.data.success) {
          setDuties(response.data.data);
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to fetch invigilation duties.');
      } finally {
        setLoading(false);
      }
    };
    fetchDuties();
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

          {/* Duties List */}
          <div className="col-lg-8">
            <div className="glass-card p-4 h-100">
              <h3 className="brand-font fs-5 mb-4">Upcoming Duties</h3>
              
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-secondary mt-3">Loading duties schedule...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              ) : duties.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-calendar-check text-secondary display-5 mb-3 d-block"></i>
                  <span className="text-secondary">No invigilation duties currently assigned to you.</span>
                </div>
              ) : (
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
                      {duties.map((duty) => (
                        <tr key={duty._id}>
                          <td>
                            <div className="fw-semibold">{duty.subject}</div>
                            <span className="text-secondary small font-monospace" style={{ fontSize: '11px' }}>
                              Sem: {duty.semester} | Dept: {duty.department}
                            </span>
                          </td>
                          <td>
                            {new Date(duty.date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                            <br />
                            <span className="text-secondary small">{duty.time} ({duty.duration} hours)</span>
                          </td>
                          <td>
                            <span className="badge bg-secondary bg-opacity-30 text-light border border-secondary">
                              {duty.roomNumber || 'Not Assigned'}
                            </span>
                          </td>
                          <td className="text-end">
                            <button 
                              className="btn btn-secondary-premium py-1 px-2.5 small" 
                              onClick={() => alert(`Swap request for ${duty.subject} can be submitted in Swap Duties module.`)}
                            >
                              Swap Duty
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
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
