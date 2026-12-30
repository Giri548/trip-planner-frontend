import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Register() {
  const { register } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await register({ name, email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err?.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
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
              <h3 className="fw-bold mb-1">Create Your Account</h3>
              <p className="text-muted small mb-0">
                Join Tripora and start planning smarter journeys today.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-navy">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your full name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-navy">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-navy">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Create a password (min 8 characters)"
                  minLength={8}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-navy">Confirm Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Repeat your password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-tripora-primary w-100 py-2 mb-3"
                disabled={submitting}
              >
                {submitting ? 'Creating Account...' : 'Register Account'}
              </button>

              <p className="text-center small text-muted mb-0">
                Already have an account?{' '}
                <Link to="/login" className="text-sky-dark fw-semibold">
                  Sign In
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
