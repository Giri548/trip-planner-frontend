import React from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container">
          <h1 className="fw-bold mb-2">About Tripora</h1>
          <p className="mb-0">
            Making travel planning smarter, calmer, and more inspiring for every explorer.
          </p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-5 align-items-center mb-5">
          <div className="col-lg-6">
            <img
              src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
              alt="Travel planning map"
              className="img-fluid rounded-4 shadow"
            />
          </div>
          <div className="col-lg-6">
            <span className="text-sky-dark fw-semibold small text-uppercase">Our Mission</span>
            <h2 className="fw-bold mt-1 mb-3">Designed for Modern Travelers</h2>
            <p className="text-secondary" style={{ lineHeight: 1.7 }}>
              Tripora was created to bring destination discovery, budget planning, and trip
              organization into one intuitive platform. Instead of juggling dozens of spreadsheets
              and browser tabs, travelers can plan, save, and customize every detail effortlessly.
            </p>
            <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
              Whether it’s a weekend mountain escape or a multi-city international adventure,
              Tripora helps you travel with clarity and confidence.
            </p>
            <Link to="/planner" className="btn btn-tripora-primary">
              Start Planning Now
            </Link>
          </div>
        </div>

        <div className="row g-4 text-center">
          {[
            { value: '50+', label: 'Curated Destinations' },
            { value: '12K+', label: 'Trips Planned' },
            { value: '4.9/5', label: 'Average Traveler Rating' },
            { value: '24/7', label: 'Travel Planning Support' }
          ].map((stat) => (
            <div className="col-6 col-md-3" key={stat.label}>
              <div className="tripora-card p-4">
                <div className="fs-2 fw-bold text-navy">{stat.value}</div>
                <div className="text-muted small">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
