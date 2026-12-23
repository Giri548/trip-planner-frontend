import React, { useState } from 'react';
import PackageCard from '../components/PackageCard';
import { useApp } from '../context/AppContext';

export default function Packages() {
  const { packages } = useApp();
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Beach', 'Culture', 'Mountain', 'City', 'Luxury'];
  const filtered =
    category === 'All' ? packages : packages.filter((p) => p.category === category);

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container">
          <h1 className="fw-bold mb-2">Travel Packages</h1>
          <p className="mb-0">
            Curated holiday packages with accommodation, guided experiences, and transparent pricing.
          </p>
        </div>
      </div>

      <div className="container py-5">
        <div className="d-flex flex-wrap gap-2 mb-4">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn btn-sm rounded-pill px-3 ${
                category === cat ? 'btn-tripora-primary' : 'btn-outline-secondary'
              }`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="row g-4">
          {filtered.map((pkg) => (
            <div className="col-md-6 col-lg-4" key={pkg.id}>
              <PackageCard pkg={pkg} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
