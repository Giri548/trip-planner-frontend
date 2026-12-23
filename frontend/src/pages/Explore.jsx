import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DestinationCard from '../components/DestinationCard';
import { useApp } from '../context/AppContext';

export default function Explore() {
  const { destinations } = useApp();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [region, setRegion] = useState('All');
  const [maxPrice, setMaxPrice] = useState(35000);

  const categories = ['All', 'Beach', 'Mountain', 'Culture', 'City', 'Luxury', 'Adventure'];
  const regions = ['All', 'Europe', 'Asia', 'Americas', 'Middle East'];

  const filtered = useMemo(() => {
    return destinations.filter((d) => {
      const matchQuery =
        !query.trim() ||
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.country.toLowerCase().includes(query.toLowerCase()) ||
        d.description.toLowerCase().includes(query.toLowerCase());
      const matchCategory = category === 'All' || d.category === category;
      const matchRegion = region === 'All' || d.region === region;
      const matchPrice = d.pricePerDay <= Number(maxPrice);
      return matchQuery && matchCategory && matchRegion && matchPrice;
    });
  }, [destinations, query, category, region, maxPrice]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setRegion('All');
    setMaxPrice(35000);
  };

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container">
          <h1 className="fw-bold mb-2">Explore Destinations</h1>
          <p className="mb-0">
            Browse inspiring destinations worldwide and filter by travel style, region, and budget.
          </p>
        </div>
      </div>

      <div className="container py-5">
        {/* Search & Filter Bar */}
        <div className="tripora-card p-4 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-lg-4">
              <label className="form-label small fw-semibold text-navy mb-1">
                Search Destinations
              </label>
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="City, country, or keyword..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="col-sm-6 col-lg-2">
              <label className="form-label small fw-semibold text-navy mb-1">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-sm-6 col-lg-2">
              <label className="form-label small fw-semibold text-navy mb-1">Region</label>
              <select
                className="form-select"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-sm-8 col-lg-2">
              <label className="form-label small fw-semibold text-navy mb-1">
                Max Price/Day: <span className="text-sky-dark">₹{Number(maxPrice).toLocaleString('en-IN')}</span>
              </label>
              <input
                type="range"
                className="form-range"
                min="8000"
                max="35000"
                step="1000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </div>

            <div className="col-sm-4 col-lg-2 d-grid">
              <button type="button" className="btn btn-tripora-outline" onClick={resetFilters}>
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="text-muted small">
            Showing <strong className="text-navy">{filtered.length}</strong> destinations
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="tripora-card p-5 text-center">
            <i className="bi bi-compass display-4 text-muted mb-3 d-block"></i>
            <h5 className="fw-bold">No destinations found</h5>
            <p className="text-muted mb-3">Try adjusting your search or filter criteria.</p>
            <button className="btn btn-tripora-primary btn-sm" onClick={resetFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map((dest) => (
              <div className="col-md-6 col-lg-4" key={dest.id}>
                <DestinationCard destination={dest} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
