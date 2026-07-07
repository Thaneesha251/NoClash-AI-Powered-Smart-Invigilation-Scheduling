import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessInfo(null);

    if (!email) {
      setError('Please provide an email address');
      return;
    }

    setLoading(true);
    try {
      const data = await forgotPassword(email);
      setSuccessInfo(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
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
          <h2 className="brand-font text-gradient fs-4 mb-3 text-center">Recover Password</h2>
          <p className="text-secondary text-center small mb-4">
            Enter your register email to receive a password reset token.
          </p>

          {error && (
            <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 text-danger rounded-3 py-2 px-3 small mb-3">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </div>
          )}

          {successInfo ? (
            <div className="space-y-3">
              <div className="alert alert-success bg-success bg-opacity-10 border border-success border-opacity-20 text-success rounded-3 p-3 small mb-3">
                <i className="bi bi-check-circle-fill me-2"></i>
                Password recovery token generated successfully.
              </div>

              <div className="p-3 bg-white bg-opacity-5 border border-white border-opacity-5 rounded-3 mb-3">
                <span className="text-secondary small d-block mb-2">Simulated Reset Link:</span>
                <Link
                  to={`/reset-password/${successInfo.resetToken}`}
                  className="btn btn-premium btn-sm w-100 text-center text-white"
                >
                  Go to Password Reset Page
                </Link>
                <span className="text-secondary font-monospace d-block text-center mt-2" style={{ fontSize: '10px' }}>
                  Token: {successInfo.resetToken.substring(0, 12)}...
                </span>
              </div>

              <Link to="/login" className="btn btn-secondary-premium w-100 text-center">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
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
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-premium w-100 py-2.5 d-flex align-items-center justify-content-center gap-2 mb-3"
                disabled={loading}
              >
                {loading ? (
                  <span className="spinner-border spinner-border-sm" role="status"></span>
                ) : (
                  <>
                    <span>Generate Reset Token</span>
                    <i className="bi bi-key"></i>
                  </>
                )}
              </button>

              <Link to="/login" className="text-decoration-none text-center d-block small text-secondary hover:text-white">
                Cancel and return
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
