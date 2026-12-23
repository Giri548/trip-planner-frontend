import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { login, showToast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('aarav@tripora.com');
  const [password, setPassword] = useState('password123');
  const [role, setRole] = useState('User');
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email, role);
    navigate(role === 'Admin' ? '/admin' : '/dashboard');
  };

  const handleReset = (e) => {
    e.preventDefault();
    showToast(`Password reset link sent to ${resetEmail}`);
    setForgotMode(false);
    setResetEmail('');
  };

  return (
    <div className="container py-5 fade-in-up">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-5">
          <div className="tripora-card p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="tripora-brand-icon mx-auto mb-3" style={{ width: 48, height: 48 }}>
                <i className="bi bi-compass-fill fs-4"></i>
              </div>
              <h3 className="fw-bold mb-1">
                {forgotMode ? 'Reset Password' : 'Welcome Back'}
              </h3>
              <p className="text-muted small mb-0">
                {forgotMode
                  ? 'Enter your email address and we will send a reset link.'
                  : 'Sign in to access your Tripora trips and saved destinations.'}
              </p>
            </div>

            {forgotMode ? (
              <form onSubmit={handleReset}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-navy">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-tripora-primary w-100 py-2 mb-3">
                  Send Reset Link
                </button>
                <button
                  type="button"
                  className="btn btn-link w-100 text-decoration-none small text-sky-dark"
                  onClick={() => setForgotMode(false)}
                >
                  Back to Login
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-navy">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label small fw-semibold text-navy mb-0">Password</label>
                    <button
                      type="button"
                      className="btn btn-link p-0 small text-sky-dark text-decoration-none"
                      onClick={() => setForgotMode(true)}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold text-navy">Sign in as</label>
                  <select
                    className="form-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="User">Traveler (User)</option>
                    <option value="Admin">Administrator (Admin)</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-tripora-primary w-100 py-2 mb-3">
                  Sign In
                </button>

                <p className="text-center small text-muted mb-0">
                  Don’t have an account?{' '}
                  <Link to="/register" className="text-sky-dark fw-semibold">
                    Create an account
                  </Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
