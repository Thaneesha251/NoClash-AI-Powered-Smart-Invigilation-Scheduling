import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DashboardCards from '../components/dashboard/DashboardCards';
import {
  WorkloadChart,
  DepartmentChart,
  MonthlyStatsChart,
  ConflictTrendChart
} from '../components/dashboard/ChartComponents';

function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [workload, setWorkload] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [conflictsTrend, setConflictsTrend] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, workloadRes, deptsRes, monthlyRes, conflictsRes] = await Promise.all([
        axios.get('/api/dashboard/stats'),
        axios.get('/api/dashboard/workload'),
        axios.get('/api/dashboard/departments'),
        axios.get('/api/dashboard/monthly'),
        axios.get('/api/dashboard/conflicts')
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.data);
      if (workloadRes.data?.success) setWorkload(workloadRes.data.data);
      if (deptsRes.data?.success) setDepartments(deptsRes.data.data);
      if (monthlyRes.data?.success) setMonthly(monthlyRes.data.data);
      if (conflictsRes.data?.success) setConflictsTrend(conflictsRes.data.data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError(err.response?.data?.message || 'Failed to connect to backend services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="position-relative min-vh-100 d-flex flex-column justify-content-between overflow-hidden">
      {/* Decorative background orbs */}
      <div className="glow-orb-1"></div>
      <div className="glow-orb-2"></div>

      {/* Navigation bar */}
      <nav className="navbar navbar-expand-lg navbar-dark border-bottom border-secondary border-opacity-10 py-3 position-relative z-1">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2 brand-font fs-4" to="/dashboard">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </Link>
          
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
      <main className="container my-5 position-relative z-1">
        <div className="row g-4">
          
          {/* Header Banner */}
          <div className="col-12">
            <div className="glass-card p-4">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div>
                  <span className="badge bg-primary bg-opacity-10 border border-primary border-opacity-20 text-primary rounded-pill px-3 py-1.5 mb-2 d-inline-block small">
                    <span className="status-dot online me-1"></span> Admin Control Center
                  </span>
                  <h1 className="brand-font display-6 text-gradient fw-bold mb-1">Administrative Overview</h1>
                  <p className="text-secondary mb-0">System metrics, scheduling efficiency stats, and department-wide invigilation distribution.</p>
                </div>
                
                <button 
                  onClick={fetchDashboardData} 
                  className="btn btn-secondary-premium py-2 px-3 small d-flex align-items-center gap-2"
                  disabled={loading}
                >
                  <i className={`bi bi-arrow-clockwise ${loading ? 'spin-animation' : ''}`}></i>
                  <span>Refresh Dashboard</span>
                </button>
              </div>
            </div>
          </div>

          {/* Error alerts */}
          {error && (
            <div className="col-12">
              <div className="alert alert-danger border-danger border-opacity-20 bg-danger bg-opacity-10 text-white rounded-4 p-4 d-flex align-items-center gap-3" role="alert">
                <i className="bi bi-exclamation-triangle-fill text-danger fs-3"></i>
                <div>
                  <h5 className="alert-heading fw-bold mb-1">Database Connectivity Error</h5>
                  <p className="mb-0 small">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards Section */}
          <div className="col-12">
            <DashboardCards stats={stats} loading={loading} />
          </div>

          {/* Charts Grid */}
          <div className="col-12 col-xl-8">
            <div className="glass-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                  <h3 className="brand-font fs-5 text-white mb-1">Faculty Workload Distribution</h3>
                  <p className="text-secondary small mb-0">Compares total assigned exam invigilation duties per faculty member.</p>
                </div>
                <span className="badge bg-white bg-opacity-5 border border-white border-opacity-5 text-secondary px-2.5 py-1 small rounded-pill">
                  Duties Count
                </span>
              </div>
              <WorkloadChart data={workload} loading={loading} />
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="glass-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                  <h3 className="brand-font fs-5 text-white mb-1">Department Duties</h3>
                  <p className="text-secondary small mb-0">Duties distribution share by academic department.</p>
                </div>
              </div>
              <DepartmentChart data={departments} loading={loading} />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="glass-card p-4">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                  <h3 className="brand-font fs-5 text-white mb-1">Monthly Exam Statistics</h3>
                  <p className="text-secondary small mb-0">Overview of exam conduct frequencies month by month.</p>
                </div>
              </div>
              <MonthlyStatsChart data={monthly} loading={loading} />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="glass-card p-4">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                  <h3 className="brand-font fs-5 text-white mb-1">Conflict Analysis Trend</h3>
                  <p className="text-secondary small mb-0">Track schedule collisions detected by the AI rule engine over time.</p>
                </div>
              </div>
              <ConflictTrendChart data={conflictsTrend} loading={loading} />
            </div>
          </div>

          {/* Quick Management Links */}
          <div className="col-12">
            <div className="border-top border-secondary border-opacity-10 pt-4 mt-2">
              <h3 className="brand-font fs-5 mb-4 text-white">Quick Directories Access</h3>
              <div className="row g-3">
                <div className="col-12 col-sm-6 col-md-4 col-lg-2.4">
                  <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <i className="bi bi-people-fill text-gradient-purple-indigo"></i>
                        <h4 className="brand-font fs-6 mb-0 text-white">Faculty Directory</h4>
                      </div>
                      <p className="text-secondary small mb-0" style={{ fontSize: '11px' }}>
                        Configure teaching roles, experience details, and departments.
                      </p>
                    </div>
                    <Link to="/dashboard/faculty" className="btn btn-secondary-premium py-1.5 mt-3 small text-center">
                      Open Faculty
                    </Link>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2.4">
                  <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <i className="bi bi-calendar3-event text-gradient-purple-indigo"></i>
                        <h4 className="brand-font fs-6 mb-0 text-white">Exam Schedules</h4>
                      </div>
                      <p className="text-secondary small mb-0" style={{ fontSize: '11px' }}>
                        Set exam subjects, date slots, durations, and sizes.
                      </p>
                    </div>
                    <Link to="/dashboard/exams" className="btn btn-secondary-premium py-1.5 mt-3 small text-center">
                      Open Exams
                    </Link>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2.4">
                  <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <i className="bi bi-door-open-fill text-gradient-purple-indigo"></i>
                        <h4 className="brand-font fs-6 mb-0 text-white">Room Registry</h4>
                      </div>
                      <p className="text-secondary small mb-0" style={{ fontSize: '11px' }}>
                        Map building halls, student capacities, and availability.
                      </p>
                    </div>
                    <Link to="/dashboard/rooms" className="btn btn-secondary-premium py-1.5 mt-3 small text-center">
                      Open Rooms
                    </Link>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2.4">
                  <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <i className="bi bi-calendar-x-fill text-gradient-purple-indigo"></i>
                        <h4 className="brand-font fs-6 mb-0 text-white">Leave Requests</h4>
                      </div>
                      <p className="text-secondary small mb-0" style={{ fontSize: '11px' }}>
                        Review, approve, or reject faculty leaves.
                      </p>
                    </div>
                    <Link to="/dashboard/leaves" className="btn btn-secondary-premium py-1.5 mt-3 small text-center">
                      Open Leaves
                    </Link>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2.4">
                  <div className="glass-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <i className="bi bi-cpu-fill text-gradient-purple-indigo"></i>
                        <h4 className="brand-font fs-6 mb-0 text-white">AI Rule Engine</h4>
                      </div>
                      <p className="text-secondary small mb-0" style={{ fontSize: '11px' }}>
                        Verify schedule integrity, view and solve active collisions.
                      </p>
                    </div>
                    <Link to="/dashboard/schedule" className="btn btn-secondary-premium py-1.5 mt-3 small text-center">
                      Open AI Engine
                    </Link>
                  </div>
                </div>
              </div>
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

export default Dashboard;
