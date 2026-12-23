import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function UserProfile() {
  const { currentUser, updateProfile } = useApp();
  const [form, setForm] = useState({
    name: currentUser?.name || 'Traveler',
    email: currentUser?.email || 'traveler@tripora.com',
    phone: currentUser?.phone || '',
    location: currentUser?.location || '',
    bio: currentUser?.bio || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile(form);
  };

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container">
          <h1 className="fw-bold mb-1">User Profile</h1>
          <p className="mb-0">Manage your personal details and traveler preferences.</p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4 justify-content-center">
          <div className="col-lg-4">
            <div className="tripora-card p-4 text-center">
              <div
                className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center text-white fw-bold display-6"
                style={{ width: 92, height: 92, backgroundColor: '#0b2545' }}
              >
                {form.name.charAt(0).toUpperCase()}
              </div>
              <h5 className="fw-bold mb-1">{form.name}</h5>
              <p className="text-muted small mb-2">{form.email}</p>
              <span className="badge rounded-pill bg-info bg-opacity-25 text-dark px-3 py-2">
                {currentUser?.role || 'User'} Account
              </span>
            </div>
          </div>

          <div className="col-lg-7">
            <form className="tripora-card p-4" onSubmit={handleSubmit}>
              <h5 className="fw-bold mb-3">Profile Settings</h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Full Name</label>
                  <input
                    className="form-control"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Phone</label>
                  <input
                    className="form-control"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Location</label>
                  <input
                    className="form-control"
                    placeholder="City, Country"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold text-navy">Bio</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  ></textarea>
                </div>
                <div className="col-12 pt-2">
                  <button type="submit" className="btn btn-tripora-primary px-4">
                    Save Profile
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
