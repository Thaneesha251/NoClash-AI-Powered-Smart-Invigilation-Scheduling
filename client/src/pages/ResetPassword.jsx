import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { token } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    setSubmitError('');

    if (!password || !confirmPassword) {
      setValidationError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await resetPassword(token, password);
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
      <div className="glow-orb-1"></div>
      <div className="glow-orb-2"></div>

      <div className="w-100 position-relative z-1" style={{ maxWidth: '420px' }}>
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 brand-font fs-3 text-white">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </Link>
        </div>

        <div className="glass-card p-4 p-md-5">
          <h2 className="brand-font text-gradient fs-4 mb-3 text-center">Reset Password</h2>
          <p className="text-secondary text-center small mb-4">
            Enter a strong new password for your account.
          </p>

          {validationError && (
            <div className="alert alert-warning bg-warning bg-opacity-10 border border-warning border-opacity-20 text-warning rounded-3 py-2 px-3 small mb-3">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {validationError}
            </div>
          )}

          {submitError && (
            <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 text-danger rounded-3 py-2 px-3 small mb-3">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="password" className="form-label text-secondary small">New Password</label>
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

            <div className="mb-4">
              <label htmlFor="confirmPassword" className="form-label text-secondary small">Confirm New Password</label>
              <div className="input-group">
                <span className="input-group-text bg-white bg-opacity-5 border-secondary border-opacity-20 text-secondary">
                  <i className="bi bi-lock-check"></i>
                </span>
                <input
                  type="password"
                  className="form-control glass-input"
                  id="confirmPassword"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-premium w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 mb-3"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="spinner-border spinner-border-sm" role="status"></span>
              ) : (
                <>
                  <span>Save Password</span>
                  <i className="bi bi-check-lg"></i>
                </>
              )}
            </button>

            <Link to="/login" className="text-decoration-none text-center d-block small text-secondary hover:text-white">
              Cancel and return
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
