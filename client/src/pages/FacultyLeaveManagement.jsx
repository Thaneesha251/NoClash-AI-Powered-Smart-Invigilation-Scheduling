import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function FacultyLeaveManagement() {
  const { user, logout } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form State
  const [leaveDate, setLeaveDate] = useState('');
  const [reason, setReason] = useState('');
  
  // Custom Toast State
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  // Get today's date in YYYY-MM-DD format to prevent choosing past dates
  const todayStr = new Date().toISOString().split('T')[0];

  const showToast = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const fetchMyLeaves = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/leaves/my');
      if (response.data && response.data.success) {
        setLeaves(response.data.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch your leave history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!leaveDate) {
      showToast('Please select a leave date.', 'error');
      return;
    }

    if (!reason || !reason.trim()) {
      showToast('Please provide a reason for the leave.', 'error');
      return;
    }

    setFormLoading(true);
    try {
      const response = await axios.post('/api/leaves', {
        leaveDate,
        reason: reason.trim()
      });

      if (response.data && response.data.success) {
        showToast('Leave request submitted successfully!', 'success');
        setLeaveDate('');
        setReason('');
        fetchMyLeaves(); // Refresh leave history
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to submit leave request.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-success bg-opacity-10 border border-success border-opacity-20 text-success';
      case 'Rejected':
        return 'bg-danger bg-opacity-10 border border-danger border-opacity-20 text-danger';
      case 'Pending':
      default:
        return 'bg-warning bg-opacity-10 border border-warning border-opacity-20 text-warning';
    }
  };

  return (
    <div className="position-relative min-vh-100 d-flex flex-column justify-content-between overflow-hidden">
      {/* Decorative background orbs */}
      <div className="glow-orb-1"></div>
      <div className="glow-orb-2"></div>

      {/* Floating Premium Toast */}
      {notification.show && (
        <div className="position-fixed top-0 end-0 p-4" style={{ zIndex: 9999 }}>
          <div 
            className="glass-card border border-opacity-20 d-flex align-items-center gap-3 py-3 px-4 shadow-lg"
            style={{
              borderColor: notification.type === 'success' ? '#2ecc71' : '#e74c3c',
              background: 'rgba(15, 15, 25, 0.85)',
              backdropFilter: 'blur(10px)',
              borderRadius: '16px',
              minWidth: '300px'
            }}
          >
            <i className={`bi ${notification.type === 'success' ? 'bi-check-circle-fill text-success' : 'bi-exclamation-triangle-fill text-danger'} fs-4`}></i>
            <div className="text-white fw-semibold">{notification.message}</div>
            <button 
              type="button" 
              className="btn-close btn-close-white ms-auto" 
              style={{ fontSize: '0.8rem' }} 
              onClick={() => setNotification({ show: false, message: '', type: 'success' })}
            ></button>
          </div>
        </div>
      )}

      {/* Navigation bar */}
      <nav className="navbar navbar-expand-lg navbar-dark border-bottom border-secondary border-opacity-10 py-3 position-relative z-1">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2 brand-font fs-4" to="/my-duties">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </Link>
          
          <div className="d-flex align-items-center gap-3">
            <Link to="/my-duties" className="btn btn-secondary-premium py-1.5 px-3 small d-flex align-items-center gap-2">
              <i className="bi bi-calendar3"></i>
              <span>My Duties</span>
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
            <div className="glass-card p-4 mb-2">
              <span className="badge bg-primary bg-opacity-10 border border-primary border-opacity-20 text-primary rounded-pill px-3 py-1.5 mb-2 d-inline-block small">
                Faculty Portal
              </span>
              <h1 className="brand-font display-6 text-gradient fw-bold mb-1">Leave Management</h1>
              <p className="text-secondary mb-0">Apply for leaves and track your approval status online.</p>
            </div>
          </div>

          {/* Form Column */}
          <div className="col-lg-5">
            <div className="glass-card p-4 h-100">
              <h3 className="brand-font fs-5 mb-4">Apply Leave</h3>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label text-secondary small">Faculty Name</label>
                  <input
                    type="text"
                    className="form-control glass-input"
                    value={user?.name || ''}
                    disabled
                    readOnly
                  />
                  <div className="form-text text-muted" style={{ fontSize: '11px' }}>Auto-filled from your profile.</div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-secondary small">Leave Date <span className="text-danger">*</span></label>
                  <input
                    type="date"
                    className="form-control glass-input"
                    value={leaveDate}
                    onChange={(e) => setLeaveDate(e.target.value)}
                    min={todayStr}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label text-secondary small">Reason for Leave <span className="text-danger">*</span></label>
                  <textarea
                    className="form-control glass-input"
                    rows="4"
                    placeholder="Provide a detailed reason for leave..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    maxLength="500"
                    required
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-premium w-100 d-flex align-items-center justify-content-center gap-2 py-2"
                  disabled={formLoading}
                >
                  {formLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-fill"></i>
                      <span>Submit Request</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* History Column */}
          <div className="col-lg-7">
            <div className="glass-card p-4 h-100">
              <h3 className="brand-font fs-5 mb-4">My Leave Requests</h3>
              
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-secondary mt-3">Loading leave history...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              ) : leaves.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-calendar-x text-secondary display-5 mb-3 d-block"></i>
                  <span className="text-secondary">No leave requests found.</span>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-dark table-hover border-secondary border-opacity-10 align-middle">
                    <thead>
                      <tr className="text-secondary small">
                        <th scope="col">Leave Date</th>
                        <th scope="col">Reason</th>
                        <th scope="col" className="text-center">Status</th>
                        <th scope="col" className="text-end">Applied Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaves.map((leave) => (
                        <tr key={leave._id}>
                          <td className="fw-semibold">
                            {new Date(leave.leaveDate).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>
                          <td className="small text-secondary" style={{ maxWidth: '220px', wordBreak: 'break-word' }}>
                            {leave.reason}
                          </td>
                          <td className="text-center">
                            <span className={`badge px-3 py-1.5 rounded-pill small ${getStatusBadgeClass(leave.status)}`}>
                              {leave.status}
                            </span>
                          </td>
                          <td className="text-end text-secondary small">
                            {new Date(leave.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-top border-secondary border-opacity-10 py-4 position-relative z-1 bg-black bg-opacity-30 mt-5">
        <div className="container text-center">
          <span className="text-secondary small">© 2026 noClash. Faculty Portal.</span>
        </div>
      </footer>
    </div>
  );
}

export default FacultyLeaveManagement;
