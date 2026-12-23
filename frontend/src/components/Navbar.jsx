import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top tripora-navbar py-2">
      <div className="container">
        <Link className="navbar-brand tripora-brand" to="/">
          <span className="tripora-brand-icon">
            <i className="bi bi-compass-fill"></i>
          </span>
          <span>
            Tripora
          </span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#triporaNav"
          aria-controls="triporaNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="triporaNav">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <NavLink className="nav-link tripora-nav-link" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tripora-nav-link" to="/explore">
                Explore
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tripora-nav-link" to="/packages">
                Packages
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tripora-nav-link" to="/planner">
                Trip Planner
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tripora-nav-link" to="/my-trips">
                My Trips
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tripora-nav-link" to="/about">
                About
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link tripora-nav-link" to="/contact">
                Contact
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            {currentUser ? (
              <div className="dropdown">
                <button
                  className="btn btn-tripora-outline btn-sm dropdown-toggle d-flex align-items-center gap-2"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="bi bi-person-circle fs-6"></i>
                  <span>{currentUser.name.split(' ')[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 mt-2">
                  <li>
                    <Link className="dropdown-item py-2" to="/dashboard">
                      <i className="bi bi-speedometer2 me-2 text-primary"></i>
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2" to="/profile">
                      <i className="bi bi-person me-2 text-primary"></i>
                      Profile
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2" to="/admin">
                      <i className="bi bi-shield-lock me-2 text-primary"></i>
                      Admin Panel
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item py-2 text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-tripora-outline btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-tripora-primary btn-sm">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
