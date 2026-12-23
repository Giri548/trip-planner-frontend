import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function DestinationCard({ destination }) {
  const { savedIds, toggleSaveDestination } = useApp();
  const isSaved = savedIds.includes(destination.id);

  return (
    <div className="tripora-card d-flex flex-column">
      <div className="tripora-card-img-wrap">
        <img
          src={destination.image}
          alt={destination.name}
          className="tripora-card-img"
          loading="lazy"
        />
        <span className="tripora-card-badge">{destination.category}</span>
        <button
          type="button"
          className={`tripora-save-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => toggleSaveDestination(destination.id)}
          aria-label={isSaved ? 'Remove from saved' : 'Save destination'}
          title={isSaved ? 'Remove from saved' : 'Save destination'}
        >
          <i className={`bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'}`}></i>
        </button>
      </div>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-start mb-1">
          <h5 className="fw-bold mb-0">{destination.name}</h5>
          <span className="badge bg-warning bg-opacity-25 text-dark fw-semibold">
            <i className="bi bi-star-fill text-warning me-1"></i>
            {destination.rating}
          </span>
        </div>

        <p className="text-muted small mb-2">
          <i className="bi bi-geo-alt-fill text-sky-dark me-1"></i>
          {destination.country} · {destination.duration}
        </p>

        <p className="small text-secondary mb-3 flex-grow-1" style={{ lineHeight: 1.55 }}>
          {destination.description.length > 98
            ? `${destination.description.slice(0, 98)}...`
            : destination.description}
        </p>

        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
          <div>
            <span className="text-muted small d-block" style={{ lineHeight: 1 }}>
              From
            </span>
            <span className="fw-bold text-navy fs-6">₹{Number(destination.pricePerDay).toLocaleString('en-IN')}/day</span>
          </div>
          <Link
            to={`/destinations/${destination.id}`}
            className="btn btn-tripora-primary btn-sm"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
