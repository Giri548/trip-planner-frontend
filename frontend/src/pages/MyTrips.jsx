import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function MyTrips() {
  const { trips, updateTrip, deleteTrip } = useApp();
  const [editing, setEditing] = useState(null);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    updateTrip(editing.id, {
      title: editing.title,
      origin: editing.origin,
      destination: editing.destination,
      startDate: editing.startDate,
      endDate: editing.endDate,
      travelers: Number(editing.travelers),
      budget: Number(editing.budget),
      status: editing.status,
      notes: editing.notes
    });
    setEditing(null);
  };

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h1 className="fw-bold mb-1">My Trips</h1>
            <p className="mb-0">Manage your planned and upcoming journeys in one place.</p>
          </div>
          <Link to="/planner" className="btn btn-tripora-sky">
            <i className="bi bi-plus-circle me-2"></i>
            Plan New Trip
          </Link>
        </div>
      </div>

      <div className="container py-5">
        {trips.length === 0 ? (
          <div className="tripora-card p-5 text-center">
            <i className="bi bi-suitcase2 display-4 text-muted mb-3 d-block"></i>
            <h5 className="fw-bold">No trips planned yet</h5>
            <p className="text-muted mb-3">
              Start organizing your next getaway using our Smart Trip Planner.
            </p>
            <Link to="/planner" className="btn btn-tripora-primary">
              Create Your First Trip
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {trips.map((trip) => (
              <div className="col-md-6 col-lg-4" key={trip.id}>
                <div className="tripora-card p-4 d-flex flex-column h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span
                      className={`badge rounded-pill ${
                        trip.status === 'Upcoming'
                          ? 'bg-info bg-opacity-25 text-dark'
                          : 'bg-secondary bg-opacity-25 text-dark'
                      }`}
                    >
                      {trip.status}
                    </span>
                    <span className="fw-bold text-navy">₹{Number(trip.budget).toLocaleString('en-IN')}</span>
                  </div>

                  <h5 className="fw-bold mb-1">{trip.title}</h5>
                  <p className="text-muted small mb-3">
                    <i className="bi bi-geo-alt-fill text-sky-dark me-1"></i>
                    {trip.origin} → {trip.destination}
                  </p>

                  <div className="small text-secondary d-flex flex-column gap-1 mb-3">
                    <div>
                      <i className="bi bi-calendar3 me-2 text-navy"></i>
                      {trip.startDate} to {trip.endDate}
                    </div>
                    <div>
                      <i className="bi bi-people me-2 text-navy"></i>
                      {trip.travelers} {trip.travelers === 1 ? 'Traveler' : 'Travelers'}
                    </div>
                  </div>

                  {trip.preferences?.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mb-3">
                      {trip.preferences.map((pref) => (
                        <span
                          key={pref}
                          className="badge fw-normal"
                          style={{ backgroundColor: '#e0f2fe', color: '#0369a1' }}
                        >
                          {pref}
                        </span>
                      ))}
                    </div>
                  )}

                  {trip.notes && (
                    <p className="small text-muted fst-italic flex-grow-1 mb-3">“{trip.notes}”</p>
                  )}

                  <div className="d-flex gap-2 pt-3 border-top mt-auto">
                    <button
                      type="button"
                      className="btn btn-tripora-outline btn-sm flex-grow-1"
                      onClick={() => setEditing({ ...trip })}
                    >
                      <i className="bi bi-pencil-square me-1"></i>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => deleteTrip(trip.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(11,37,69,0.5)' }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content rounded-4 border-0 shadow" onSubmit={handleSaveEdit}>
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">Edit Trip Details</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditing(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Trip Title</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Origin</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editing.origin}
                      onChange={(e) => setEditing({ ...editing, origin: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Destination</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editing.destination}
                      onChange={(e) => setEditing({ ...editing, destination: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      required
                      value={editing.startDate}
                      onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      required
                      value={editing.endDate}
                      onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Travelers</label>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      value={editing.travelers}
                      onChange={(e) => setEditing({ ...editing, travelers: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Budget (₹)</label>
                    <input
                      type="number"
                      className="form-control"
                      min="100"
                      value={editing.budget}
                      onChange={(e) => setEditing({ ...editing, budget: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Status</label>
                    <select
                      className="form-select"
                      value={editing.status}
                      onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="Planned">Planned</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Notes</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={editing.notes || ''}
                      onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                    ></textarea>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-top">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-tripora-primary btn-sm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
