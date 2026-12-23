import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function UserDashboard() {
  const { currentUser, trips, destinations, savedIds, activities } = useApp();
  const savedDestinations = destinations.filter((d) => savedIds.includes(d.id));
  const upcomingTrips = trips.filter((t) => t.status === 'Upcoming');

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h1 className="fw-bold mb-1">
              Welcome back, {currentUser ? currentUser.name.split(' ')[0] : 'Traveler'}
            </h1>
            <p className="mb-0">
              Here is a quick overview of your trips, saved places, and recent travel activity.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Link to="/planner" className="btn btn-tripora-sky">
              <i className="bi bi-plus-circle me-2"></i>New Trip
            </Link>
            <Link to="/profile" className="btn btn-outline-light">
              <i className="bi bi-gear me-2"></i>Profile Settings
            </Link>
          </div>
        </div>
      </div>

      <div className="container py-5">
        {/* Stat Cards */}
        <div className="row g-3 mb-4">
          {[
            { label: 'My Trips', value: trips.length, icon: 'bi-suitcase2-fill' },
            { label: 'Upcoming Trips', value: upcomingTrips.length, icon: 'bi-calendar-event-fill' },
            { label: 'Saved Destinations', value: savedDestinations.length, icon: 'bi-heart-fill' },
            {
              label: 'Total Planned Budget',
              value: `₹${trips.reduce((sum, t) => sum + Number(t.budget || 0), 0).toLocaleString('en-IN')}`,
              icon: 'bi-wallet2'
            }
          ].map((stat) => (
            <div className="col-sm-6 col-lg-3" key={stat.label}>
              <div className="tripora-stat-card d-flex align-items-center gap-3">
                <div className="tripora-stat-icon">
                  <i className={`bi ${stat.icon}`}></i>
                </div>
                <div>
                  <div className="text-muted small">{stat.label}</div>
                  <div className="fs-4 fw-bold text-navy">{stat.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-4">
          {/* Upcoming Trips & Saved */}
          <div className="col-lg-8">
            <div className="tripora-card p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Upcoming Trips</h5>
                <Link to="/my-trips" className="small text-sky-dark fw-semibold">
                  View All
                </Link>
              </div>
              {upcomingTrips.length === 0 ? (
                <p className="text-muted small mb-0">No upcoming trips scheduled yet.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {upcomingTrips.map((trip) => (
                    <div
                      key={trip.id}
                      className="p-3 rounded-3 bg-sky-tint d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                    >
                      <div>
                        <div className="fw-bold text-navy">{trip.title}</div>
                        <div className="small text-muted">
                          <i className="bi bi-geo-alt me-1"></i>
                          {trip.destination} · {trip.startDate} to {trip.endDate}
                        </div>
                      </div>
                      <span className="fw-bold text-navy">₹{Number(trip.budget).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="tripora-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Saved Destinations</h5>
                <Link to="/explore" className="small text-sky-dark fw-semibold">
                  Explore More
                </Link>
              </div>
              {savedDestinations.length === 0 ? (
                <p className="text-muted small mb-0">You haven’t saved any destinations yet.</p>
              ) : (
                <div className="row g-3">
                  {savedDestinations.map((dest) => (
                    <div className="col-sm-6" key={dest.id}>
                      <Link
                        to={`/destinations/${dest.id}`}
                        className="d-flex align-items-center gap-3 p-2 border rounded-3 text-decoration-none"
                      >
                        <img
                          src={dest.image}
                          alt={dest.name}
                          className="rounded-3"
                          style={{ width: 64, height: 64, objectFit: 'cover' }}
                        />
                        <div>
                          <div className="fw-bold text-navy small">{dest.name}</div>
                          <div className="text-muted small">{dest.country}</div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="col-lg-4">
            <div className="tripora-card p-4">
              <h5 className="fw-bold mb-3">Recent Activities</h5>
              <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                {activities.slice(0, 6).map((act) => (
                  <li key={act.id} className="d-flex gap-2 align-items-start small">
                    <i className="bi bi-dot fs-4 text-sky-dark" style={{ lineHeight: 0.9 }}></i>
                    <div>
                      <div className="text-navy fw-medium">{act.text}</div>
                      <div className="text-muted">{act.time}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
