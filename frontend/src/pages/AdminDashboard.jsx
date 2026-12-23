import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function AdminDashboard() {
  const {
    users,
    destinations,
    packages,
    bookings,
    saveUser,
    deleteUser,
    saveDestination,
    deleteDestination,
    savePackage,
    deletePackage,
    saveBooking,
    deleteBooking
  } = useApp();

  const [tab, setTab] = useState('users');
  const [modal, setModal] = useState(null); // { type, data }

  const stats = [
    { label: 'Total Users', value: users.length, icon: 'bi-people-fill' },
    { label: 'Total Destinations', value: destinations.length, icon: 'bi-geo-alt-fill' },
    { label: 'Total Bookings', value: bookings.length, icon: 'bi-calendar-check-fill' },
    { label: 'Travel Packages', value: packages.length, icon: 'bi-box-seam-fill' }
  ];

  const openAdd = (type) => {
    if (type === 'users') {
      setModal({ type, data: { name: '', email: '', role: 'User', status: 'Active' } });
    } else if (type === 'destinations') {
      setModal({
        type,
        data: {
          name: '',
          country: '',
          region: 'Europe',
          category: 'Beach',
          pricePerDay: 15000,
          duration: '5 Days',
          image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
          description: ''
        }
      });
    } else if (type === 'packages') {
      setModal({
        type,
        data: {
          title: '',
          destination: '',
          duration: '5 Days / 4 Nights',
          price: 99999,
          category: 'Beach',
          image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
          includes: ['Hotel Stay', 'Breakfast', 'Transfers'],
          description: ''
        }
      });
    } else if (type === 'bookings') {
      setModal({
        type,
        data: {
          customer: '',
          item: packages[0]?.title || 'Travel Package',
          date: new Date().toISOString().split('T')[0],
          guests: 2,
          amount: 115000,
          status: 'Confirmed'
        }
      });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const { type, data } = modal;
    if (type === 'users') saveUser(data);
    if (type === 'destinations') saveDestination({ ...data, pricePerDay: Number(data.pricePerDay) });
    if (type === 'packages') savePackage({ ...data, price: Number(data.price) });
    if (type === 'bookings') {
      saveBooking({ ...data, guests: Number(data.guests), amount: Number(data.amount) });
    }
    setModal(null);
  };

  const updateField = (key, value) => {
    setModal((prev) => ({ ...prev, data: { ...prev.data, [key]: value } }));
  };

  return (
    <div className="fade-in-up">
      <div className="tripora-page-header">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h1 className="fw-bold mb-1">Admin Dashboard</h1>
            <p className="mb-0">Manage users, destinations, travel packages, and bookings.</p>
          </div>
          <button className="btn btn-tripora-sky" onClick={() => openAdd(tab)}>
            <i className="bi bi-plus-lg me-2"></i>
            Add {tab.slice(0, -1).replace(/^\w/, (c) => c.toUpperCase())}
          </button>
        </div>
      </div>

      <div className="container py-5">
        {/* KPI Row */}
        <div className="row g-3 mb-4">
          {stats.map((s) => (
            <div className="col-sm-6 col-lg-3" key={s.label}>
              <div className="tripora-stat-card d-flex align-items-center gap-3">
                <div className="tripora-stat-icon">
                  <i className={`bi ${s.icon}`}></i>
                </div>
                <div>
                  <div className="text-muted small">{s.label}</div>
                  <div className="fs-4 fw-bold text-navy">{s.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Management Panel */}
        <div className="row g-4">
          <div className="col-lg-3">
            <div className="tripora-card p-3 d-flex flex-column gap-1">
              {[
                { id: 'users', label: 'Manage Users', icon: 'bi-people' },
                { id: 'destinations', label: 'Manage Destinations', icon: 'bi-geo-alt' },
                { id: 'packages', label: 'Manage Packages', icon: 'bi-box-seam' },
                { id: 'bookings', label: 'Manage Bookings', icon: 'bi-calendar-check' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`tripora-side-link ${tab === item.id ? 'active' : ''}`}
                  onClick={() => setTab(item.id)}
                >
                  <i className={`bi ${item.icon}`}></i>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="col-lg-9">
            <div className="tripora-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0 text-capitalize">Manage {tab}</h5>
                <button className="btn btn-tripora-primary btn-sm" onClick={() => openAdd(tab)}>
                  <i className="bi bi-plus-circle me-1"></i>Add New
                </button>
              </div>

              <div className="table-responsive">
                {tab === 'users' && (
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="fw-semibold text-navy">{u.name}</td>
                          <td>{u.email}</td>
                          <td>{u.role}</td>
                          <td>
                            <span
                              className={`badge ${
                                u.status === 'Active' ? 'bg-success bg-opacity-25 text-success' : 'bg-secondary bg-opacity-25 text-secondary'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-primary me-1"
                              onClick={() => setModal({ type: 'users', data: { ...u } })}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteUser(u.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {tab === 'destinations' && (
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Destination</th>
                        <th>Country</th>
                        <th>Category</th>
                        <th>Price/Day</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {destinations.map((d) => (
                        <tr key={d.id}>
                          <td className="fw-semibold text-navy">{d.name}</td>
                          <td>{d.country}</td>
                          <td><span className="badge bg-info bg-opacity-25 text-dark">{d.category}</span></td>
                          <td>₹{Number(d.pricePerDay).toLocaleString('en-IN')}</td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-primary me-1"
                              onClick={() => setModal({ type: 'destinations', data: { ...d } })}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteDestination(d.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {tab === 'packages' && (
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Package</th>
                        <th>Destination</th>
                        <th>Duration</th>
                        <th>Price</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {packages.map((p) => (
                        <tr key={p.id}>
                          <td className="fw-semibold text-navy">{p.title}</td>
                          <td>{p.destination}</td>
                          <td>{p.duration}</td>
                          <td>₹{Number(p.price).toLocaleString('en-IN')}</td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-primary me-1"
                              onClick={() => setModal({ type: 'packages', data: { ...p } })}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deletePackage(p.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {tab === 'bookings' && (
                  <table className="table table-hover align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Customer</th>
                        <th>Package</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="fw-semibold text-navy">{b.customer}</td>
                          <td>{b.item}</td>
                          <td>{b.date}</td>
                          <td>₹{Number(b.amount).toLocaleString('en-IN')}</td>
                          <td>
                            <span
                              className={`badge ${
                                b.status === 'Confirmed'
                                  ? 'bg-success bg-opacity-25 text-success'
                                  : 'bg-warning bg-opacity-25 text-dark'
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-primary me-1"
                              onClick={() => setModal({ type: 'bookings', data: { ...b } })}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteBooking(b.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(11,37,69,0.5)' }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content rounded-4 border-0 shadow" onSubmit={handleSave}>
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold text-capitalize">
                  {modal.data.id ? 'Edit' : 'Add'} {modal.type.slice(0, -1)}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setModal(null)}
                ></button>
              </div>
              <div className="modal-body">
                {modal.type === 'users' && (
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Full Name</label>
                      <input className="form-control" required value={modal.data.name} onChange={(e) => updateField('name', e.target.value)} />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Email</label>
                      <input type="email" className="form-control" required value={modal.data.email} onChange={(e) => updateField('email', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Role</label>
                      <select className="form-select" value={modal.data.role} onChange={(e) => updateField('role', e.target.value)}>
                        <option value="User">User</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Status</label>
                      <select className="form-select" value={modal.data.status} onChange={(e) => updateField('status', e.target.value)}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                )}

                {modal.type === 'destinations' && (
                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Name</label>
                      <input className="form-control" required value={modal.data.name} onChange={(e) => updateField('name', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Country</label>
                      <input className="form-control" required value={modal.data.country} onChange={(e) => updateField('country', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Category</label>
                      <select className="form-select" value={modal.data.category} onChange={(e) => updateField('category', e.target.value)}>
                        <option>Beach</option>
                        <option>Mountain</option>
                        <option>Culture</option>
                        <option>City</option>
                        <option>Luxury</option>
                        <option>Adventure</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Price / Day (₹)</label>
                      <input type="number" className="form-control" required value={modal.data.pricePerDay} onChange={(e) => updateField('pricePerDay', e.target.value)} />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Description</label>
                      <textarea className="form-control" rows="2" required value={modal.data.description} onChange={(e) => updateField('description', e.target.value)} />
                    </div>
                  </div>
                )}

                {modal.type === 'packages' && (
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Package Title</label>
                      <input className="form-control" required value={modal.data.title} onChange={(e) => updateField('title', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Destination</label>
                      <input className="form-control" required value={modal.data.destination} onChange={(e) => updateField('destination', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Price (₹)</label>
                      <input type="number" className="form-control" required value={modal.data.price} onChange={(e) => updateField('price', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Duration</label>
                      <input className="form-control" required value={modal.data.duration} onChange={(e) => updateField('duration', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Category</label>
                      <select className="form-select" value={modal.data.category} onChange={(e) => updateField('category', e.target.value)}>
                        <option>Beach</option>
                        <option>Culture</option>
                        <option>Mountain</option>
                        <option>City</option>
                        <option>Luxury</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Description</label>
                      <textarea className="form-control" rows="2" required value={modal.data.description} onChange={(e) => updateField('description', e.target.value)} />
                    </div>
                  </div>
                )}

                {modal.type === 'bookings' && (
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Customer Name</label>
                      <input className="form-control" required value={modal.data.customer} onChange={(e) => updateField('customer', e.target.value)} />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Package</label>
                      <input className="form-control" required value={modal.data.item} onChange={(e) => updateField('item', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Travel Date</label>
                      <input type="date" className="form-control" required value={modal.data.date} onChange={(e) => updateField('date', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Amount (₹)</label>
                      <input type="number" className="form-control" required value={modal.data.amount} onChange={(e) => updateField('amount', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Guests</label>
                      <input type="number" className="form-control" min="1" required value={modal.data.guests} onChange={(e) => updateField('guests', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Status</label>
                      <select className="form-select" value={modal.data.status} onChange={(e) => updateField('status', e.target.value)}>
                        <option>Confirmed</option>
                        <option>Pending</option>
                        <option>Cancelled</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer border-top">
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-tripora-primary btn-sm">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
