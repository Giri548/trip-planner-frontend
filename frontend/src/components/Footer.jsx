import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="tripora-footer pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: 36, height: 36, backgroundColor: '#133b6e', color: '#38bdf8' }}
              >
                <i className="bi bi-compass-fill fs-5"></i>
              </span>
              <span className="fs-4 fw-bold text-white font-display">Tripora</span>
            </div>
            <p className="small text-secondary-emphasis mb-3" style={{ color: '#94a3b8' }}>
              Smart travel planning made simple. Discover inspiring destinations, craft personalized
              itineraries, and organize every trip in one clean workspace.
            </p>
            <div className="d-flex gap-3">
              <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
                <i className="bi bi-facebook fs-5"></i>
              </a>
              <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram">
                <i className="bi bi-instagram fs-5"></i>
              </a>
              <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter">
                <i className="bi bi-twitter-x fs-5"></i>
              </a>
              <a href="#youtube" onClick={(e) => e.preventDefault()} aria-label="YouTube">
                <i className="bi bi-youtube fs-5"></i>
              </a>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-semibold mb-3">Explore</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link to="/explore">Destinations</Link></li>
              <li><Link to="/packages">Travel Packages</Link></li>
              <li><Link to="/planner">Trip Planner</Link></li>
              <li><Link to="/my-trips">My Trips</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-semibold mb-3">Company</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/dashboard">User Dashboard</Link></li>
              <li><Link to="/admin">Admin Panel</Link></li>
            </ul>
          </div>

          <div className="col-lg-4">
            <h6 className="fw-semibold mb-3">Contact Information</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0" style={{ color: '#cbd5e1' }}>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-geo-alt text-info"></i>
                <span>42 Marina Skyline Road, Bengaluru, India</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-envelope text-info"></i>
                <span>support@tripora.com</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-telephone text-info"></i>
                <span>+91 80 4567 8900</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-clock text-info"></i>
                <span>Mon – Sat: 9:00 AM – 7:00 PM IST</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 small" style={{ color: '#94a3b8' }}>
          <span>© 2026 Tripora – Smart Travel Planner. All rights reserved.</span>
          <div className="d-flex gap-3 mt-2 mt-md-0">
            <Link to="/about">Privacy Policy</Link>
            <Link to="/about">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
