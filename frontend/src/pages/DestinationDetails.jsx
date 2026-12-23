import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function DestinationDetails() {
  const { id } = useParams();
  const { destinations, savedIds, toggleSaveDestination } = useApp();
  const dest = destinations.find((d) => d.id === id);

  if (!dest) {
    return (
      <div className="container py-5 text-center">
        <h3 className="fw-bold mb-2">Destination Not Found</h3>
        <p className="text-muted mb-4">The destination you are looking for does not exist.</p>
        <Link to="/explore" className="btn btn-tripora-primary">
          Back to Explore
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(dest.id);

  return (
    <div className="fade-in-up">
      {/* Hero Banner */}
      <div
        className="position-relative"
        style={{
          height: 360,
          backgroundImage: `url(${dest.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(11, 37, 69, 0.56)' }}
        ></div>
        <div className="container h-100 position-relative d-flex flex-column justify-content-end pb-4 text-white">
          <Link to="/explore" className="text-light small mb-3 d-inline-flex align-items-center gap-1">
            <i className="bi bi-arrow-left"></i> Back to Destinations
          </Link>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
            <span className="badge bg-info text-dark fw-semibold">{dest.category}</span>
            <span className="badge bg-light text-dark">
              <i className="bi bi-star-fill text-warning me-1"></i>
              {dest.rating} ({dest.reviews} reviews)
            </span>
          </div>
          <h1 className="display-5 fw-bold text-white mb-1">{dest.name}</h1>
          <p className="mb-0 text-light opacity-90">
            <i className="bi bi-geo-alt-fill me-1 text-info"></i>
            {dest.country} · {dest.region}
          </p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="tripora-card p-4 mb-4">
              <h4 className="fw-bold mb-3">Overview</h4>
              <p className="text-secondary" style={{ lineHeight: 1.7 }}>
                {dest.description}
              </p>

              <hr className="my-4" />

              <h5 className="fw-bold mb-3">Top Highlights</h5>
              <div className="row g-3">
                {(dest.highlights || []).map((item) => (
                  <div className="col-sm-6" key={item}>
                    <div className="d-flex align-items-start gap-2 p-3 rounded-3 bg-sky-tint">
                      <i className="bi bi-check-circle-fill text-sky-dark mt-1"></i>
                      <span className="small fw-medium text-navy">{item}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="tripora-card p-4">
              <h5 className="fw-bold mb-3">Suggested Itinerary Snapshot</h5>
              <div className="d-flex flex-column gap-3">
                {[
                  { day: 'Day 1', title: 'Arrival & Orientation', note: 'Check into your stay and enjoy a scenic evening stroll.' },
                  { day: 'Day 2', title: 'Iconic Landmarks', note: `Explore the signature attractions and local culture of ${dest.name}.` },
                  { day: 'Day 3', title: 'Local Cuisine & Hidden Gems', note: 'Discover neighborhood markets, cafés, and panoramic viewpoints.' }
                ].map((step) => (
                  <div key={step.day} className="d-flex gap-3 align-items-start">
                    <span className="badge bg-navy px-3 py-2">{step.day}</span>
                    <div>
                      <div className="fw-semibold text-navy">{step.title}</div>
                      <div className="small text-muted">{step.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="tripora-card p-4 sticky-top" style={{ top: 88 }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <span className="text-muted small d-block">Estimated Budget</span>
                  <span className="fs-3 fw-bold text-navy">₹{Number(dest.pricePerDay).toLocaleString('en-IN')}</span>
                  <span className="text-muted small"> / day</span>
                </div>
                <button
                  className={`btn btn-sm ${isSaved ? 'btn-danger' : 'btn-tripora-outline'}`}
                  onClick={() => toggleSaveDestination(dest.id)}
                >
                  <i className={`bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'} me-1`}></i>
                  {isSaved ? 'Saved' : 'Save'}
                </button>
              </div>

              <ul className="list-group list-group-flush mb-4 small">
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted"><i className="bi bi-calendar3 me-2"></i>Best Time</span>
                  <span className="fw-semibold text-navy">{dest.bestTime || 'Year-round'}</span>
                </li>
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted"><i className="bi bi-clock me-2"></i>Recommended</span>
                  <span className="fw-semibold text-navy">{dest.duration}</span>
                </li>
                <li className="list-group-item px-0 d-flex justify-content-between">
                  <span className="text-muted"><i className="bi bi-cloud-sun me-2"></i>Typical Weather</span>
                  <span className="fw-semibold text-navy">{dest.weather || 'Pleasant'}</span>
                </li>
              </ul>

              <div className="d-grid gap-2">
                <Link
                  to={`/planner?destination=${encodeURIComponent(`${dest.name}, ${dest.country}`)}`}
                  className="btn btn-tripora-primary py-2"
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  Plan Trip Here
                </Link>
                <Link to="/packages" className="btn btn-tripora-outline py-2">
                  View Packages
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
