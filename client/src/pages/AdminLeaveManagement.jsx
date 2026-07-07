import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function AdminLeaveManagement() {
  const { user, logout } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering & Pagination State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Custom Toast State
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  // Custom Confirmation Dialog State
  const [confirmDialog, setConfirmDialog] = useState({
    show: false,
    leaveId: null,
    targetStatus: null,
    facultyName: '',
    leaveDate: ''
  });

  const showToast = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const fetchLeaves = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/admin/leaves', {
        params: {
          page,
          limit: 10,
          status: statusFilter || undefined,
          faculty: search || undefined
        }
      });

      if (response.data && response.data.success) {
        setLeaves(response.data.data);
        setTotalPages(response.data.pages);
        setTotalItems(response.data.total);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to fetch leave requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchLeaves();
  };

  const openConfirmation = (leave, status) => {
    setConfirmDialog({
      show: true,
      leaveId: leave._id,
      targetStatus: status,
      facultyName: leave.facultyName,
      leaveDate: leave.leaveDate
    });
  };

  const handleStatusChange = async () => {
    const { leaveId, targetStatus } = confirmDialog;
    
    // Close dialog
    setConfirmDialog({ show: false, leaveId: null, targetStatus: null, facultyName: '', leaveDate: '' });

    try {
      const response = await axios.patch(`/api/admin/leaves/${leaveId}`, {
        status: targetStatus
      });

      if (response.data && response.data.success) {
        showToast(`Request successfully ${targetStatus.toLowerCase()}!`, 'success');
        fetchLeaves(); // Instantly refresh list
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update leave status.', 'error');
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

      {/* Custom Confirmation Dialog Overlay */}
      {confirmDialog.show && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" 
          style={{ zIndex: 9999, background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(5px)' }}
        >
          <div 
            className="glass-card p-4 text-center border border-white border-opacity-10 shadow-2xl animate-fade-in" 
            style={{ maxWidth: '420px', width: '90%', background: 'rgba(15, 15, 25, 0.95)' }}
          >
            <i 
              className={`bi ${
                confirmDialog.targetStatus === 'Approved' 
                  ? 'bi-check-circle-fill text-success' 
                  : 'bi-x-circle-fill text-danger'
              } display-5 mb-3 d-block`}
            ></i>
            <h3 className="brand-font fs-4 text-white mb-2">Confirm Status Update</h3>
            <p className="text-secondary small mb-4">
              Are you sure you want to mark the leave request for <strong>{confirmDialog.facultyName}</strong> on <strong>{
                new Date(confirmDialog.leaveDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })
              }</strong> as <strong className={confirmDialog.targetStatus === 'Approved' ? 'text-success' : 'text-danger'}>
                {confirmDialog.targetStatus}
              </strong>?
            </p>
            <div className="d-flex justify-content-center gap-3">
              <button 
                type="button" 
                className="btn btn-secondary-premium py-1.5 px-4 text-white rounded-3 border-opacity-20" 
                onClick={() => setConfirmDialog({ show: false, leaveId: null, targetStatus: null, facultyName: '', leaveDate: '' })}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className={`btn ${confirmDialog.targetStatus === 'Approved' ? 'btn-success' : 'btn-danger'} py-1.5 px-4 rounded-3`}
                onClick={handleStatusChange}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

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
          <Link className="navbar-brand d-flex align-items-center gap-2 brand-font fs-4" to="/dashboard">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </Link>
          
          <div className="d-flex align-items-center gap-3">
            <Link to="/dashboard" className="btn btn-secondary-premium py-1.5 px-3 small d-flex align-items-center gap-2">
              <i className="bi bg-transparent bi-chevron-left"></i>
              <span>Back to Dashboard</span>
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
            <div className="glass-card p-4">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                  <h1 className="brand-font fs-3 text-gradient fw-bold mb-1">Leave Request Directory</h1>
                  <p className="text-secondary mb-0 small">Review and manage leave submissions from college faculty.</p>
                </div>
              </div>

              {/* Filters */}
              <form onSubmit={handleSearchSubmit} className="row g-3 mb-4">
                <div className="col-md-5">
                  <div className="input-group">
                    <span className="input-group-text bg-white bg-opacity-5 border-secondary border-opacity-20 text-secondary">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="Search by faculty name..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      autoComplete="off"
                    />
                    <button type="submit" className="btn btn-secondary-premium border-start-0 py-1.5">
                      Search
                    </button>
                  </div>
                </div>

                <div className="col-md-4">
                  <select
                    className="form-select glass-input w-100"
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                  >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </form>

              {/* Data Table */}
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-secondary mt-3">Loading leave requests...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              ) : leaves.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-calendar-x text-secondary display-5 mb-3 d-block"></i>
                  <span className="text-secondary">No leave requests found matching filters.</span>
                </div>
              ) : (
                <>
                  <div className="table-responsive">
                    <table className="table table-dark table-hover border-secondary border-opacity-10 align-middle">
                      <thead>
                        <tr className="text-secondary small">
                          <th scope="col">Faculty Name</th>
                          <th scope="col">Leave Date</th>
                          <th scope="col">Reason</th>
                          <th scope="col">Applied On</th>
                          <th scope="col" className="text-center">Status</th>
                          <th scope="col" className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaves.map((leave) => (
                          <tr key={leave._id}>
                            <td>
                              <div className="fw-semibold">{leave.facultyName}</div>
                              <span className="text-secondary small font-monospace" style={{ fontSize: '11px' }}>
                                ID: {leave.facultyId}
                              </span>
                            </td>
                            <td className="fw-semibold">
                              {new Date(leave.leaveDate).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </td>
                            <td className="small text-secondary" style={{ maxWidth: '280px', wordBreak: 'break-word' }}>
                              {leave.reason}
                            </td>
                            <td className="text-secondary small">
                              {new Date(leave.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>
                            <td className="text-center">
                              <span className={`badge px-3 py-1.5 rounded-pill small ${getStatusBadgeClass(leave.status)}`}>
                                {leave.status}
                              </span>
                            </td>
                            <td className="text-end">
                              <div className="d-inline-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm px-2.5 py-1.5 d-flex align-items-center gap-1.5"
                                  onClick={() => openConfirmation(leave, 'Approved')}
                                  disabled={leave.status === 'Approved'}
                                >
                                  <i className="bi bi-check-lg"></i>
                                  <span className="d-none d-sm-inline">Approve</span>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm px-2.5 py-1.5 d-flex align-items-center gap-1.5"
                                  onClick={() => openConfirmation(leave, 'Rejected')}
                                  disabled={leave.status === 'Rejected'}
                                >
                                  <i className="bi bi-x-lg"></i>
                                  <span className="d-none d-sm-inline">Reject</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="d-flex align-items-center justify-content-between border-top border-secondary border-opacity-10 pt-4 mt-3">
                      <span className="text-secondary small">
                        Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalItems} total requests)
                      </span>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-secondary-premium py-1 px-3 btn-sm"
                          disabled={page === 1}
                          onClick={() => setPage(p => Math.max(p - 1, 1))}
                        >
                          Previous
                        </button>
                        <button
                          className="btn btn-secondary-premium py-1 px-3 btn-sm"
                          disabled={page === totalPages}
                          onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-top border-secondary border-opacity-10 py-4 position-relative z-1 bg-black bg-opacity-30 mt-5">
        <div className="container text-center">
          <span className="text-secondary small">© 2026 noClash. Admin Panel Protected Area.</span>
        </div>
      </footer>
    </div>
  );
}

export default AdminLeaveManagement;
