import React from 'react';
import { useApp } from '../context/AppContext';

export default function PackageCard({ pkg }) {
  const { addBooking } = useApp();

  return (
    <div className="tripora-card d-flex flex-column">
      <div className="tripora-card-img-wrap">
        <img src={pkg.image} alt={pkg.title} className="tripora-card-img" loading="lazy" />
        <span className="tripora-card-badge">{pkg.category}</span>
      </div>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
          <h5 className="fw-bold mb-0">{pkg.title}</h5>
          <span className="badge bg-warning bg-opacity-25 text-dark fw-semibold">
            <i className="bi bi-star-fill text-warning me-1"></i>
            {pkg.rating}
          </span>
        </div>

        <p className="text-muted small mb-2">
          <i className="bi bi-geo-alt text-sky-dark me-1"></i>
          {pkg.destination} · <i className="bi bi-clock ms-1 me-1"></i>
          {pkg.duration}
        </p>

        <p className="small text-secondary mb-3">{pkg.description}</p>

        <div className="d-flex flex-wrap gap-1 mb-3 flex-grow-1 align-content-start">
          {pkg.includes.map((item) => (
            <span
              key={item}
              className="badge rounded-pill fw-medium"
              style={{ backgroundColor: '#e0f2fe', color: '#0369a1' }}
            >
              <i className="bi bi-check2 me-1"></i>
              {item}
            </span>
          ))}
        </div>

        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
          <div>
            <span className="text-muted small d-block" style={{ lineHeight: 1 }}>
              Starting at
            </span>
            <span className="fw-bold text-navy fs-5">₹{Number(pkg.price).toLocaleString('en-IN')}</span>
          </div>
          <button
            type="button"
            className="btn btn-tripora-sky btn-sm"
            onClick={() => addBooking(pkg, 1)}
          >
            Book Package
          </button>
        </div>
      </div>
    </div>
  );
}
