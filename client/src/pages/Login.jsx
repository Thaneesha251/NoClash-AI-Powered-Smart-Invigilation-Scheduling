import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/dashboard');
      } else {
        navigate('/my-duties');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    setSubmitError('');

    if (!email || !password) {
      setValidationError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'admin') {
        navigate('/dashboard');
      } else {
        navigate('/my-duties');
      }
    } catch (err) {
      setSubmitError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center position-relative px-3">
      {/* Decorative background gradients */}
      <div className="glow-orb-1"></div>
      <div className="glow-orb-2"></div>

      <div className="w-100 position-relative z-1" style={{ maxWidth: '420px' }}>
        {/* Brand logo/badge */}
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 brand-font fs-3 text-white">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </Link>
          <p className="text-secondary small mt-2">AI-Powered Smart Invigilation Platform</p>
        </div>

        {/* Login Glass Card */}
        <div className="glass-card p-4 p-md-5">
          <h2 className="brand-font text-gradient fs-4 mb-4 text-center">Sign In to Continue</h2>

          {validationError && (
            <div className="alert alert-warning bg-warning bg-opacity-10 border border-warning border-opacity-20 text-warning rounded-3 py-2 px-3 small mb-3">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {validationError}
            </div>
          )}

          {submitError && (
            <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 text-danger rounded-3 py-2 px-3 small mb-3">
              <i className="bi bi-shield-slash-fill me-2"></i>
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="mb-3">
              <label htmlFor="email" className="form-label text-secondary small">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-white bg-opacity-5 border-secondary border-opacity-20 text-secondary">
                  <i className="bi bi-envelope"></i>
                </span>
                <input
                  type="email"
                  className="form-control glass-input"
                  id="email"
                  placeholder="name@noclash.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between mb-1">
                <label htmlFor="password" className="form-label text-secondary small mb-0">Password</label>
                <Link to="/forgot-password" className="small text-gradient-purple-indigo text-decoration-none">
                  Forgot?
                </Link>
              </div>
              <div className="input-group">
                <span className="input-group-text bg-white bg-opacity-5 border-secondary border-opacity-20 text-secondary">
                  <i className="bi bi-lock"></i>
                </span>
                <input
                  type="password"
                  className="form-control glass-input"
                  id="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-premium w-100 py-2.5 d-flex align-items-center justify-content-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <i className="bi bi-box-arrow-in-right"></i>
                </>
              )}
            </button>
          </form>

          {/* Seed accounts helper hint */}
          <div className="mt-4 pt-3 border-top border-secondary border-opacity-10 text-center">
            <span className="text-secondary small d-block mb-1">Demo Credentials:</span>
            <div className="d-flex flex-column gap-1 text-secondary font-monospace small" style={{ fontSize: '11px' }}>
              <div>Admin: admin@noclash.edu / AdminPass123!</div>
              <div>Faculty: faculty1@noclash.edu / FacultyPass1!</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
