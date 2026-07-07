import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function AiRuleEngine() {
  const { logout } = useAuth();
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Custom Toast state
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  // Local hidden conflicts list (for Rejected suggestions)
  const [rejectedConflictIds, setRejectedConflictIds] = useState(new Set());

  const showToast = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const checkSchedule = async (showSuccessMsg = false) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/schedule/check');
      if (response.data && response.data.success) {
        setConflicts(response.data.data);
        setRejectedConflictIds(new Set()); // Reset rejected state on fresh check
        if (showSuccessMsg) {
          showToast(`Schedule check complete. Found ${response.data.data.length} conflicts.`, 'info');
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to check schedule conflicts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSchedule();
  }, []);

  const handleGenerateSchedule = async () => {
    setActionLoading(true);
    try {
      const response = await axios.post('/api/schedule/generate');
      if (response.data && response.data.success) {
        showToast('Duty schedule generated successfully!', 'success');
        // Automatically check schedule after generation
        await checkSchedule();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to generate schedule.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleClearSchedule = async () => {
    if (!window.confirm('Are you sure you want to clear all invigilator and room assignments?')) {
      return;
    }
    setActionLoading(true);
    try {
      const response = await axios.post('/api/schedule/clear');
      if (response.data && response.data.success) {
        showToast('Schedule cleared successfully.', 'success');
        setConflicts([]);
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to clear schedule.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptSuggestion = async (examId, replacementId, name) => {
    if (!window.confirm(`Are you sure you want to assign ${name} as the replacement invigilator?`)) {
      return;
    }
    setActionLoading(true);
    try {
      const response = await axios.post('/api/schedule/accept-suggestion', {
        examId,
        replacementFacultyId: replacementId
      });
      if (response.data && response.data.success) {
        showToast(`Assigned ${name} successfully!`, 'success');
        // Recheck schedule to update conflicts list
        await checkSchedule();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to accept replacement suggestion.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSuggestion = (index) => {
    // Locally hide/remove the conflict card to let admin dismiss conflicts
    setRejectedConflictIds(prev => {
      const updated = new Set(prev);
      updated.add(index);
      return updated;
    });
    showToast('Conflict suggestion dismissed.', 'info');
  };

  // Filter out dismissed conflicts
  const activeConflicts = conflicts.filter((_, idx) => !rejectedConflictIds.has(idx));

  const hardConflictsCount = conflicts.filter(c => c.severity === 'red').length;
  const softConflictsCount = conflicts.filter(c => c.severity === 'yellow').length;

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
              borderColor: notification.type === 'success' ? '#2ecc71' : notification.type === 'info' ? '#3498db' : '#e74c3c',
              background: 'rgba(15, 15, 25, 0.85)',
              backdropFilter: 'blur(10px)',
              borderRadius: '16px',
              minWidth: '300px'
            }}
          >
            <i className={`bi ${
              notification.type === 'success' 
                ? 'bi-check-circle-fill text-success' 
                : notification.type === 'info' 
                  ? 'bi-info-circle-fill text-info' 
                  : 'bi-exclamation-triangle-fill text-danger'
            } fs-4`}></i>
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
              <i className="bi bi-chevron-left"></i>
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
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div>
                  <span className="badge bg-purple bg-opacity-10 border border-purple border-opacity-20 text-gradient-purple-indigo rounded-pill px-3 py-1.5 mb-2 d-inline-block small fw-bold">
                    <i className="bi bi-cpu-fill me-1"></i> AI Rule Engine
                  </span>
                  <h1 className="brand-font fs-2 text-gradient fw-bold mb-1">Invigilation Decision Center</h1>
                  <p className="text-secondary mb-0 small">Automate duty assignment, resolve conflicts dynamically, and manage schedule integrity.</p>
                </div>
                
                {/* Control Action Buttons */}
                <div className="d-flex flex-wrap gap-2">
                  <button
                    onClick={handleGenerateSchedule}
                    className="btn btn-premium d-flex align-items-center gap-2 py-2 px-3"
                    disabled={actionLoading || loading}
                  >
                    {actionLoading ? (
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    ) : (
                      <i className="bi bi-magic"></i>
                    )}
                    <span>Generate Duty Schedule</span>
                  </button>

                  <button
                    onClick={() => checkSchedule(true)}
                    className="btn btn-secondary-premium d-flex align-items-center gap-2 py-2 px-3"
                    disabled={actionLoading || loading}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    ) : (
                      <i className="bi bi-shield-fill-check"></i>
                    )}
                    <span>Check Schedule</span>
                  </button>

                  <button
                    onClick={handleClearSchedule}
                    className="btn btn-outline-danger d-flex align-items-center gap-2 py-2 px-3"
                    disabled={actionLoading || loading}
                    style={{ borderRadius: '12px' }}
                  >
                    <i className="bi bi-trash3-fill"></i>
                    <span>Clear Schedule</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="col-md-3">
            <div className="glass-card p-4 text-center h-100 d-flex flex-column justify-content-center">
              <span className="text-secondary small d-block mb-1">Total Conflicts</span>
              <h2 className="display-5 fw-bold brand-font text-white mb-0">{conflicts.length}</h2>
              <span className="text-secondary small mt-1">Found in active schedule</span>
            </div>
          </div>

          <div className="col-md-3">
            <div className="glass-card p-4 text-center border-danger border-opacity-30 h-100 d-flex flex-column justify-content-center">
              <span className="text-danger small d-block mb-1"><i className="bi bi-x-circle-fill me-1"></i> Hard Conflicts</span>
              <h2 className="display-5 fw-bold brand-font text-danger mb-0">{hardConflictsCount}</h2>
              <span className="text-secondary small mt-1">Requires immediate resolution</span>
            </div>
          </div>

          <div className="col-md-3">
            <div className="glass-card p-4 text-center border-warning border-opacity-30 h-100 d-flex flex-column justify-content-center">
              <span className="text-warning small d-block mb-1"><i className="bi bi-exclamation-triangle-fill me-1"></i> Soft Conflicts</span>
              <h2 className="display-5 fw-bold brand-font text-warning mb-0">{softConflictsCount}</h2>
              <span className="text-secondary small mt-1">Heuristics & department rules</span>
            </div>
          </div>

          <div className="col-md-3">
            <div className="glass-card p-4 text-center h-100 d-flex flex-column justify-content-center">
              <span className="text-success small d-block mb-1">Schedule Integrity</span>
              <h2 className={`display-6 fw-bold brand-font mb-0 ${conflicts.length === 0 ? 'text-success' : 'text-info'}`}>
                {conflicts.length === 0 ? '100%' : `${Math.max(0, 100 - conflicts.length * 10)}%`}
              </h2>
              <span className="text-secondary small mt-1">Optimization efficiency index</span>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="col-12">
            <div className="glass-card p-4">
              <h3 className="brand-font fs-5 mb-4">Conflict List & Decision Optimization</h3>
              
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-secondary mt-3">AI Engine is running rule validations...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              ) : conflicts.length === 0 ? (
                <div className="text-center py-5 border border-success border-opacity-25 rounded-4 bg-success bg-opacity-5">
                  <i className="bi bi-shield-fill-check text-success display-3 mb-3 d-block"></i>
                  <h4 className="brand-font text-white mb-2 fw-semibold">No Conflicts Found</h4>
                  <p className="text-secondary col-md-6 mx-auto mb-0">
                    The AI Rule-Based Decision Engine has verified the schedule. All exams have valid invigilators and hall capacities, and there are zero collisions.
                  </p>
                </div>
              ) : activeConflicts.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-check2-all text-secondary display-5 mb-3 d-block"></i>
                  <span className="text-secondary">All detected conflicts have been processed or dismissed.</span>
                </div>
              ) : (
                <div className="row g-4">
                  {activeConflicts.map((conflict, idx) => (
                    <div className="col-12" key={idx}>
                      <div 
                        className={`glass-card p-4 border border-opacity-35`}
                        style={{
                          borderColor: conflict.severity === 'red' ? 'rgba(231, 76, 60, 0.4)' : 'rgba(241, 196, 15, 0.4)',
                          background: 'rgba(20, 20, 30, 0.65)'
                        }}
                      >
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3 pb-3 border-bottom border-secondary border-opacity-10">
                          <div className="d-flex align-items-center gap-2">
                            <span className={`badge px-3 py-1.5 rounded-pill small ${
                              conflict.severity === 'red' 
                                ? 'bg-danger bg-opacity-20 text-danger border border-danger border-opacity-20' 
                                : 'bg-warning bg-opacity-20 text-warning border border-warning border-opacity-20'
                            }`}>
                              {conflict.conflictType}
                            </span>
                            <span className="text-secondary small">
                              Exam: <strong className="text-white">{conflict.examSubject}</strong>
                            </span>
                          </div>

                          <span className="text-secondary small font-monospace">
                            Date: {new Date(conflict.examDate).toLocaleDateString()} | Slot: {conflict.examTime}
                          </span>
                        </div>

                        <div className="row g-3">
                          {/* Current Assignment Details */}
                          <div className="col-md-6">
                            <h5 className="text-secondary small uppercase fw-bold mb-2">Flagged Schedule Details</h5>
                            <div className="p-3 bg-white bg-opacity-5 rounded-3 border border-white border-opacity-5">
                              <div className="row g-2 small">
                                <div className="col-4 text-secondary">Assigned Faculty:</div>
                                <div className="col-8 fw-semibold text-white">{conflict.assignedFacultyName}</div>
                                
                                <div className="col-4 text-secondary">Assigned Room:</div>
                                <div className="col-8 fw-semibold text-white">Hall {conflict.assignedRoomNumber}</div>

                                <div className="col-4 text-secondary">Conflict Info:</div>
                                <div className="col-8 text-danger fw-semibold">{conflict.reason}</div>
                              </div>
                            </div>
                          </div>

                          {/* AI Suggested Replacement */}
                          <div className="col-md-6">
                            <h5 className="text-gradient-purple-indigo small uppercase fw-bold mb-2">
                              <i className="bi bi-lightning-charge-fill"></i> AI Suggested Optimization
                            </h5>
                            
                            {conflict.suggestedReplacement ? (
                              <div 
                                className="p-3 rounded-4 border border-opacity-10 h-100 d-flex flex-column justify-content-between"
                                style={{
                                  background: 'rgba(52, 152, 219, 0.05)',
                                  borderColor: 'rgba(52, 152, 219, 0.2)'
                                }}
                              >
                                <div>
                                  <div className="d-flex align-items-center justify-content-between mb-2">
                                    <span className="fw-semibold text-white">{conflict.suggestedReplacement.name}</span>
                                    <span className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-10 rounded-pill small">
                                      Workload: {conflict.suggestedReplacement.workload} duties
                                    </span>
                                  </div>
                                  <p className="text-secondary small mb-3" style={{ fontSize: '11px' }}>
                                    <strong>Why suggested:</strong> {conflict.justification}
                                  </p>
                                </div>

                                <div className="d-flex gap-2">
                                  <button
                                    type="button"
                                    className="btn btn-info btn-sm text-white py-1 px-3 w-50 d-flex align-items-center justify-content-center gap-1"
                                    onClick={() => handleAcceptSuggestion(conflict.examId, conflict.suggestedReplacement._id, conflict.suggestedReplacement.name)}
                                    disabled={actionLoading}
                                  >
                                    <i className="bi bi-check-lg"></i>
                                    <span>Accept Suggestion</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary-premium py-1 px-3 btn-sm w-50 d-flex align-items-center justify-content-center gap-1"
                                    onClick={() => handleRejectSuggestion(idx)}
                                    disabled={actionLoading}
                                  >
                                    <i className="bi bi-x-lg"></i>
                                    <span>Reject Suggestion</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="p-3 bg-white bg-opacity-5 rounded-4 border border-white border-opacity-5 text-center d-flex align-items-center justify-content-center h-100">
                                <span className="text-secondary small">{conflict.justification}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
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

export default AiRuleEngine;
