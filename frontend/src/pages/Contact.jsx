import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export default function Contact() {
  const { showToast, apiOnline } = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (apiOnline) {
        const res = await api.contact.submit(form);
        showToast(res?.message || 'Thank you! Your message has been sent.');
      } else {
        showToast('Message captured in demo mode. Start the backend API to persist inquiries.');
      }
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err?.message || 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container">
          <h1 className="fw-bold mb-2">Contact Us</h1>
          <p className="mb-0">Have questions about a destination or package? We’re here to help.</p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="tripora-card p-4 h-100">
              <h4 className="fw-bold mb-3">Get in Touch</h4>
              <p className="text-muted small mb-4">
                Reach out to our travel specialists for personalized itinerary guidance or booking
                assistance.
              </p>

              <div className="d-flex flex-column gap-3 small">
                <div className="d-flex gap-3 align-items-start">
                  <div className="tripora-stat-icon" style={{ width: 42, height: 42 }}>
                    <i className="bi bi-geo-alt-fill"></i>
                  </div>
                  <div>
                    <div className="fw-bold text-navy">Office Address</div>
                    <div className="text-muted">42 Marina Skyline Road, Bengaluru, India</div>
                  </div>
                </div>
                <div className="d-flex gap-3 align-items-start">
                  <div className="tripora-stat-icon" style={{ width: 42, height: 42 }}>
                    <i className="bi bi-envelope-fill"></i>
                  </div>
                  <div>
                    <div className="fw-bold text-navy">Email</div>
                    <div className="text-muted">support@tripora.com</div>
                  </div>
                </div>
                <div className="d-flex gap-3 align-items-start">
                  <div className="tripora-stat-icon" style={{ width: 42, height: 42 }}>
                    <i className="bi bi-telephone-fill"></i>
                  </div>
                  <div>
                    <div className="fw-bold text-navy">Phone</div>
                    <div className="text-muted">+91 80 4567 8900</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <form className="tripora-card p-4" onSubmit={handleSubmit}>
              <h4 className="fw-bold mb-3">Send a Message</h4>
              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Your Name</label>
                  <input
                    className="form-control"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold text-navy">Subject</label>
                  <input
                    className="form-control"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold text-navy">Message</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    minLength={10}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  ></textarea>
                </div>
                <div className="col-12 pt-2">
                  <button
                    type="submit"
                    className="btn btn-tripora-primary px-4"
                    disabled={submitting}
                  >
                    <i className="bi bi-send me-2"></i>
                    {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
