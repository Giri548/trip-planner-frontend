import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DestinationCard from '../components/DestinationCard';
import PackageCard from '../components/PackageCard';
import { useApp } from '../context/AppContext';
import { HERO_IMAGE, reviews } from '../data/sampleData';

export default function Home() {
  const { destinations, packages } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('All');
  const [searchDate, setSearchDate] = useState('');

  const popularDestinations = destinations.filter((d) => d.popular).slice(0, 6);
  const featuredPackages = packages.filter((p) => p.featured).slice(0, 3);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchCategory !== 'All') params.set('category', searchCategory);
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <div className="fade-in-up">
      {/* Hero Section */}
      <section
        className="tripora-hero"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
      >
        <div className="tripora-hero-overlay"></div>
        <div className="container tripora-hero-content py-5">
          <div className="row justify-content-center text-center text-white mb-4">
            <div className="col-lg-8">
              <span className="tripora-hero-badge mb-3">
                <i className="bi bi-compass"></i>
                Tripora – Smart Travel Planner
              </span>
              <h1 className="display-4 fw-bold text-white mb-3">
                Plan Smarter. Travel Better.
              </h1>
              <p className="lead text-light opacity-90 mb-0">
                Discover handpicked destinations, organize custom itineraries, track your budget,
                and turn every dream vacation into a seamless journey.
              </p>
            </div>
          </div>

          {/* Search Destination Box */}
          <div className="row justify-content-center">
            <div className="col-xl-10">
              <form className="tripora-search-box" onSubmit={handleSearch}>
                <div className="row g-3 align-items-end">
                  <div className="col-md-5">
                    <label className="form-label small fw-semibold text-navy mb-1">
                      Destination
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-white border-end-0 text-sky-dark">
                        <i className="bi bi-search"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-start-0"
                        placeholder="Where do you want to go? (e.g. Kyoto, Bali)"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold text-navy mb-1">
                      Travel Style
                    </label>
                    <select
                      className="form-select"
                      value={searchCategory}
                      onChange={(e) => setSearchCategory(e.target.value)}
                    >
                      <option value="All">All Styles</option>
                      <option value="Beach">Beach</option>
                      <option value="Mountain">Mountain</option>
                      <option value="Culture">Culture</option>
                      <option value="City">City</option>
                      <option value="Luxury">Luxury</option>
                      <option value="Adventure">Adventure</option>
                    </select>
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small fw-semibold text-navy mb-1">
                      When
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      value={searchDate}
                      onChange={(e) => setSearchDate(e.target.value)}
                    />
                  </div>
                  <div className="col-md-2 d-grid">
                    <button type="submit" className="btn btn-tripora-primary py-2">
                      Explore
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-5">
        <div className="container py-2">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-2">
            <div>
              <span className="text-sky-dark fw-semibold small text-uppercase">Top Picks</span>
              <h2 className="fw-bold mb-1">Popular Destinations</h2>
              <p className="text-muted mb-0">
                Handpicked places loved by Tripora travelers around the world.
              </p>
            </div>
            <Link to="/explore" className="btn btn-tripora-outline btn-sm">
              View All Destinations <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          <div className="row g-4">
            {popularDestinations.map((dest) => (
              <div className="col-md-6 col-lg-4" key={dest.id}>
                <DestinationCard destination={dest} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Travel Packages */}
      <section className="py-5 bg-sky-tint border-top border-bottom">
        <div className="container py-2">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-2">
            <div>
              <span className="text-sky-dark fw-semibold small text-uppercase">Curated Deals</span>
              <h2 className="fw-bold mb-1">Featured Travel Packages</h2>
              <p className="text-muted mb-0">
                Complete getaway bundles designed for comfort, value, and adventure.
              </p>
            </div>
            <Link to="/packages" className="btn btn-tripora-primary btn-sm">
              Explore All Packages <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          <div className="row g-4">
            {featuredPackages.map((pkg) => (
              <div className="col-md-6 col-lg-4" key={pkg.id}>
                <PackageCard pkg={pkg} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Tripora */}
      <section className="py-5">
        <div className="container py-2">
          <div className="text-center max-w-lg mx-auto mb-5">
            <span className="text-sky-dark fw-semibold small text-uppercase">Why Tripora</span>
            <h2 className="fw-bold mb-2">Everything You Need to Plan With Confidence</h2>
            <p className="text-muted mb-0">
              Built to remove the stress from trip organization so you can focus on the journey.
            </p>
          </div>

          <div className="row g-4">
            {[
              {
                icon: 'bi-map-fill',
                title: 'Smart Trip Planner',
                text: 'Organize dates, travelers, budgets, and preferences into structured trips in seconds.'
              },
              {
                icon: 'bi-wallet2',
                title: 'Budget Clarity',
                text: 'Estimate daily costs per destination and keep your entire itinerary within budget.'
              },
              {
                icon: 'bi-heart-fill',
                title: 'Saved Wishlists',
                text: 'Bookmark favorite destinations and access them anytime from your personal dashboard.'
              },
              {
                icon: 'bi-shield-check',
                title: 'Trusted Packages',
                text: 'Browse transparent travel packages with clear inclusions and honest traveler ratings.'
              }
            ].map((item) => (
              <div className="col-md-6 col-lg-3" key={item.title}>
                <div className="tripora-card p-4 text-center">
                  <div className="tripora-icon-box mx-auto">
                    <i className={`bi ${item.icon}`}></i>
                  </div>
                  <h5 className="fw-bold mb-2">{item.title}</h5>
                  <p className="text-muted small mb-0">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="py-5 bg-white border-top">
        <div className="container py-2">
          <div className="text-center mb-5">
            <span className="text-sky-dark fw-semibold small text-uppercase">Testimonials</span>
            <h2 className="fw-bold mb-2">Loved by Travelers</h2>
            <p className="text-muted mb-0">
              See what our community says about planning their trips with Tripora.
            </p>
          </div>

          <div className="row g-4">
            {reviews.map((rev) => (
              <div className="col-md-4" key={rev.id}>
                <div className="tripora-card p-4 d-flex flex-column h-100">
                  <div className="text-warning mb-3">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <i key={idx} className="bi bi-star-fill me-1"></i>
                    ))}
                  </div>
                  <p className="text-secondary small flex-grow-1" style={{ lineHeight: 1.65 }}>
                    "{rev.text}"
                  </p>
                  <div className="pt-3 border-top d-flex align-items-center gap-3">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
                      style={{ width: 42, height: 42, backgroundColor: '#0b2545' }}
                    >
                      {rev.name.charAt(0)}
                    </div>
                    <div>
                      <div className="fw-bold text-navy small">{rev.name}</div>
                      <div className="text-muted small">{rev.location}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-5">
        <div className="container">
          <div className="bg-navy text-white rounded-4 p-4 p-md-5 text-center shadow">
            <h2 className="fw-bold text-white mb-2">Ready for Your Next Adventure?</h2>
            <p className="text-light opacity-75 mb-4 mx-auto" style={{ maxWidth: 560 }}>
              Create a personalized travel plan in minutes with Tripora’s smart trip planner.
            </p>
            <div className="d-flex justify-content-center flex-wrap gap-3">
              <Link to="/planner" className="btn btn-tripora-sky px-4 py-2">
                <i className="bi bi-plus-circle me-2"></i>
                Start Planning a Trip
              </Link>
              <Link to="/explore" className="btn btn-outline-light px-4 py-2 rounded-3">
                Browse Destinations
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
