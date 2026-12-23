import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const PREFERENCES = ['Beach', 'Adventure', 'Culture', 'Food', 'Luxury', 'Relaxation', 'Photography', 'Nature'];

export default function TripPlanner() {
  const { destinations, addTrip } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(150000);
  const [preferences, setPreferences] = useState(['Culture', 'Food']);
  const [notes, setNotes] = useState('');

  const togglePref = (pref) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addTrip({
      title: title.trim() || `Trip to ${destination}`,
      origin: origin.trim(),
      destination,
      startDate,
      endDate,
      travelers: Number(travelers),
      budget: Number(budget),
      preferences,
      notes,
      status: 'Upcoming'
    });
    navigate('/my-trips');
  };

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container">
          <h1 className="fw-bold mb-2">Smart Trip Planner</h1>
          <p className="mb-0">
            Design your ideal journey by choosing your route, dates, budget, and travel preferences.
          </p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4 justify-content-center">
          <div className="col-lg-8">
            <form className="tripora-card p-4 p-md-5" onSubmit={handleSubmit}>
              <h4 className="fw-bold mb-4">Trip Details</h4>

              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold text-navy">Trip Name (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Autumn Escape to Kyoto"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Starting Location *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Bengaluru, India"
                    required
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Destination *</label>
                  <input
                    type="text"
                    list="dest-options"
                    className="form-control"
                    placeholder="Select or type destination"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  />
                  <datalist id="dest-options">
                    {destinations.map((d) => (
                      <option key={d.id} value={`${d.name}, ${d.country}`} />
                    ))}
                  </datalist>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Start Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">End Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    min={startDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Number of Travelers *</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    max="20"
                    required
                    value={travelers}
                    onChange={(e) => setTravelers(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-navy">Total Budget (INR) *</label>
                  <div className="input-group">
                    <span className="input-group-text bg-white">₹</span>
                    <input
                      type="number"
                      className="form-control"
                      min="5000"
                      step="1000"
                      required
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold text-navy d-block mb-2">
                    Travel Preferences
                  </label>
                  <div className="d-flex flex-wrap gap-2">
                    {PREFERENCES.map((pref) => {
                      const active = preferences.includes(pref);
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => togglePref(pref)}
                          className={`btn btn-sm rounded-pill px-3 ${
                            active ? 'btn-tripora-sky' : 'btn-outline-secondary'
                          }`}
                        >
                          {active && <i className="bi bi-check2 me-1"></i>}
                          {pref}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold text-navy">Notes & Ideas</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Add must-visit spots, flight notes, or hotel preferences..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  ></textarea>
                </div>

                <div className="col-12 pt-2">
                  <button type="submit" className="btn btn-tripora-primary px-4 py-2">
                    <i className="bi bi-calendar-plus me-2"></i>
                    Create Trip
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Summary Panel */}
          <div className="col-lg-4">
            <div className="tripora-card p-4 bg-sky-tint">
              <h5 className="fw-bold mb-3">
                <i className="bi bi-lightbulb-fill text-sky-dark me-2"></i>
                Live Trip Summary
              </h5>
              <ul className="list-unstyled small d-flex flex-column gap-2 mb-3">
                <li className="d-flex justify-content-between">
                  <span className="text-muted">From:</span>
                  <span className="fw-semibold text-navy">{origin || '—'}</span>
                </li>
                <li className="d-flex justify-content-between">
                  <span className="text-muted">To:</span>
                  <span className="fw-semibold text-navy">{destination || '—'}</span>
                </li>
                <li className="d-flex justify-content-between">
                  <span className="text-muted">Travelers:</span>
                  <span className="fw-semibold text-navy">{travelers}</span>
                </li>
                <li className="d-flex justify-content-between">
                  <span className="text-muted">Total Budget:</span>
                  <span className="fw-bold text-navy">₹{Number(budget || 0).toLocaleString('en-IN')}</span>
                </li>
                <li className="d-flex justify-content-between">
                  <span className="text-muted">Per Traveler:</span>
                  <span className="fw-semibold text-sky-dark">
                    ₹{Math.round(Number(budget || 0) / Math.max(1, Number(travelers))).toLocaleString('en-IN')}
                  </span>
                </li>
              </ul>
              <p className="small text-muted mb-0">
                Your trip will be saved locally so you can view, edit, or delete it anytime on the My Trips page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
