import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Home() {
  const [serverHealth, setServerHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkCount, setCheckCount] = useState(0);

  const { isAuthenticated, user } = useAuth();

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/health');
      setServerHealth(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching backend health:', err);
      setError(err.message || 'Could not connect to the backend server');
      setServerHealth(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, [checkCount]);

  return (
    <div className="position-relative min-vh-100 d-flex flex-column justify-content-between overflow-hidden">
      {/* Decorative Orbs */}
      <div className="glow-orb-1"></div>
      <div className="glow-orb-2"></div>

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark border-bottom border-secondary border-opacity-10 py-3 position-relative z-1">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2 brand-font fs-4" to="/">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
            <ul className="navbar-nav align-items-center gap-3">
              <li className="nav-item">
                <span className="badge bg-dark border border-secondary border-opacity-20 py-2 px-3 d-flex align-items-center gap-2">
                  <span className={`status-dot ${serverHealth ? 'online' : (loading ? 'warning' : 'offline')}`}></span>
                  <span className="text-secondary small">
                    {loading ? 'Checking...' : (serverHealth ? 'API Connected' : 'API Offline')}
                  </span>
                </span>
              </li>
              <li className="nav-item ms-2">
                {isAuthenticated ? (
                  <Link 
                    to={user?.role === 'admin' ? '/dashboard' : '/my-duties'} 
                    className="btn btn-secondary-premium py-1.5 px-3 small d-flex align-items-center gap-2"
                  >
                    <span>My Dashboard</span>
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                ) : (
                  <Link 
                    to="/login" 
                    className="btn btn-secondary-premium py-1.5 px-3 small d-flex align-items-center gap-2"
                  >
                    <i className="bi bi-box-arrow-in-right"></i>
                    <span>Sign In</span>
                  </Link>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Hero Section / Dashboard Landing */}
      <main className="container my-auto py-5 position-relative z-1">
        <div className="row align-items-center g-5">
          {/* Main Copy */}
          <div className="col-lg-6">
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill border border-secondary border-opacity-20 bg-white bg-opacity-5 mb-4">
              <span className="badge bg-indigo-gradient rounded-pill">v1.0.0</span>
              <span className="small text-secondary">DutyGuard Smart Engine Live</span>
            </div>
            
            <h1 className="display-4 brand-font text-gradient mb-3 fw-extrabold">
              AI-Powered Smart <br />
              <span className="text-gradient-purple-indigo">Invigilation Scheduling</span>
            </h1>
            
            <p className="lead text-secondary mb-4 col-md-10">
              Automate duty assignments, resolve schedule conflicts dynamically, and manage faculty preferences with a zero-collision decision engine.
            </p>

            <div className="d-flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link to={user?.role === 'admin' ? '/dashboard' : '/my-duties'} className="btn btn-premium d-flex align-items-center gap-2">
                  <span>Enter Platform</span>
                  <i className="bi bi-arrow-right"></i>
                </Link>
              ) : (
                <Link to="/login" className="btn btn-premium d-flex align-items-center gap-2">
                  <span>Launch Dashboard</span>
                  <i className="bi bi-arrow-right"></i>
                </Link>
              )}
              <button className="btn btn-secondary-premium d-flex align-items-center gap-2" onClick={() => setCheckCount(prev => prev + 1)}>
                <i className={`bi bi-arrow-clockwise ${loading ? 'spin' : ''}`}></i>
                <span>Refresh Status</span>
              </button>
            </div>
          </div>

          {/* Health Status & Engine Stats Glass Card */}
          <div className="col-lg-6">
            <div className="glass-card p-4 p-md-5">
              <h3 className="brand-font mb-4 fs-4 d-flex align-items-center gap-2">
                <i className="bi bi-cpu text-gradient-purple-indigo"></i>
                DutyGuard Engine Status
              </h3>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary mb-3" role="status"></div>
                  <p className="text-secondary mb-0">Querying health-check API...</p>
                </div>
              ) : error ? (
                <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 text-danger rounded-4 p-4" role="alert">
                  <div className="d-flex gap-3 align-items-start">
                    <i className="bi bi-exclamation-triangle-fill fs-4"></i>
                    <div>
                      <h5 className="alert-heading fw-bold mb-1">Backend Connection Failed</h5>
                      <p className="small mb-2">The client cannot reach the backend API server. Make sure your server is running and configured correctly.</p>
                      <hr className="border-danger border-opacity-20 my-2" />
                      <p className="small mb-0"><strong>Error details:</strong> {error}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="row g-3">
                    <div className="col-6">
                      <div className="p-3 rounded-4 bg-white bg-opacity-5 border border-white border-opacity-5">
                        <span className="text-secondary small d-block mb-1">API Node Status</span>
                        <span className="fw-bold d-flex align-items-center gap-2">
                          <span className="status-dot online"></span>
                          {serverHealth.status || 'UP'}
                        </span>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-3 rounded-4 bg-white bg-opacity-5 border border-white border-opacity-5">
                        <span className="text-secondary small d-block mb-1">Database Connection</span>
                        <span className="fw-bold text-success d-flex align-items-center gap-2">
                          <i className="bi bi-database-check"></i>
                          {serverHealth.database || 'Connected'}
                        </span>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="p-3 rounded-4 bg-white bg-opacity-5 border border-white border-opacity-5">
                        <span className="text-secondary small d-block mb-1">Backend Server Uptime</span>
                        <span className="fw-bold brand-font text-white">
                          {Math.floor(serverHealth.uptime || 0)} seconds
                        </span>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="p-3 rounded-4 bg-white bg-opacity-5 border border-white border-opacity-5">
                        <span className="text-secondary small d-block mb-1">Server Timestamp</span>
                        <span className="font-monospace text-secondary small">
                          {new Date(serverHealth.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Demo Stat Badges */}
              <div className="mt-4 pt-4 border-top border-secondary border-opacity-10 d-flex justify-content-between text-center">
                <div>
                  <h4 className="fw-bold mb-0 text-gradient-purple-indigo">120+</h4>
                  <span className="text-secondary small">Faculty Tracked</span>
                </div>
                <div className="border-start border-secondary border-opacity-10 px-3">
                  <h4 className="fw-bold mb-0 text-gradient-purple-indigo">15+</h4>
                  <span className="text-secondary small">Exam Halls</span>
                </div>
                <div className="border-start border-secondary border-opacity-10 px-3">
                  <h4 className="fw-bold mb-0 text-gradient-purple-indigo">99.8%</h4>
                  <span className="text-secondary small">Conflict Free</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-top border-secondary border-opacity-10 py-4 position-relative z-1 bg-black bg-opacity-30">
        <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
          <span className="text-secondary small">© 2026 noClash. Created for smart academic scheduling.</span>
          <div className="d-flex gap-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-secondary hover:text-white transition">
              <i className="bi bi-github fs-5"></i>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
