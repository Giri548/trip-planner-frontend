import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  initialBookings,
  initialDestinations,
  initialPackages,
  initialTrips,
  initialUsers
} from '../data/sampleData';

const AppContext = createContext(null);

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Reset cached USD sample data once when switching to INR
const CURRENCY_VERSION = 'inr-v1';
try {
  if (localStorage.getItem('tripora_currency_version') !== CURRENCY_VERSION) {
    ['tripora_destinations', 'tripora_packages', 'tripora_trips', 'tripora_bookings'].forEach(
      (k) => localStorage.removeItem(k)
    );
    localStorage.setItem('tripora_currency_version', CURRENCY_VERSION);
  }
} catch {
  // ignore storage errors
}

export function AppProvider({ children }) {
  const [destinations, setDestinations] = useState(() =>
    loadStorage('tripora_destinations', initialDestinations)
  );
  const [packages, setPackages] = useState(() =>
    loadStorage('tripora_packages', initialPackages)
  );
  const [trips, setTrips] = useState(() =>
    loadStorage('tripora_trips', initialTrips)
  );
  const [users, setUsers] = useState(() =>
    loadStorage('tripora_users', initialUsers)
  );
  const [bookings, setBookings] = useState(() =>
    loadStorage('tripora_bookings', initialBookings)
  );
  const [savedIds, setSavedIds] = useState(() =>
    loadStorage('tripora_saved', ['dest-1', 'dest-3'])
  );
  const [currentUser, setCurrentUser] = useState(() =>
    loadStorage('tripora_current_user', {
      id: 'usr-1',
      name: 'Aarav Sharma',
      email: 'aarav@tripora.com',
      phone: '+91 98765 43210',
      location: 'Bengaluru, India',
      bio: 'Passionate traveler exploring cultures, scenic coastlines, and mountain trails.',
      role: 'User'
    })
  );
  const [activities, setActivities] = useState(() =>
    loadStorage('tripora_activities', [
      { id: 'act-1', text: 'Created trip "Springtime in Kyoto"', time: '2 hours ago' },
      { id: 'act-2', text: 'Saved Santorini to wishlist', time: 'Yesterday' },
      { id: 'act-3', text: 'Updated travel preferences', time: '3 days ago' }
    ])
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('tripora_destinations', JSON.stringify(destinations));
  }, [destinations]);
  useEffect(() => {
    localStorage.setItem('tripora_packages', JSON.stringify(packages));
  }, [packages]);
  useEffect(() => {
    localStorage.setItem('tripora_trips', JSON.stringify(trips));
  }, [trips]);
  useEffect(() => {
    localStorage.setItem('tripora_users', JSON.stringify(users));
  }, [users]);
  useEffect(() => {
    localStorage.setItem('tripora_bookings', JSON.stringify(bookings));
  }, [bookings]);
  useEffect(() => {
    localStorage.setItem('tripora_saved', JSON.stringify(savedIds));
  }, [savedIds]);
  useEffect(() => {
    localStorage.setItem('tripora_current_user', JSON.stringify(currentUser));
  }, [currentUser]);
  useEffect(() => {
    localStorage.setItem('tripora_activities', JSON.stringify(activities));
  }, [activities]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const logActivity = (text) => {
    setActivities((prev) => [
      { id: `act-${Date.now()}`, text, time: 'Just now' },
      ...prev.slice(0, 11)
    ]);
  };

  const toggleSaveDestination = (id) => {
    const dest = destinations.find((d) => d.id === id);
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (dest) {
        showToast(exists ? `Removed ${dest.name} from saved` : `Saved ${dest.name} to wishlist`);
        logActivity(exists ? `Removed ${dest.name} from saved list` : `Saved ${dest.name} to wishlist`);
      }
      return next;
    });
  };

  const addTrip = (tripData) => {
    const newTrip = {
      ...tripData,
      id: `trip-${Date.now()}`,
      status: tripData.status || 'Planned'
    };
    setTrips((prev) => [newTrip, ...prev]);
    logActivity(`Created trip "${newTrip.title || newTrip.destination}"`);
    showToast('Trip created successfully!');
    return newTrip;
  };

  const updateTrip = (id, updates) => {
    setTrips((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    logActivity(`Updated trip details`);
    showToast('Trip updated successfully!');
  };

  const deleteTrip = (id) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
    logActivity('Deleted a planned trip');
    showToast('Trip deleted.');
  };

  const addBooking = (pkg, guests = 1) => {
    const booking = {
      id: `bk-${Date.now().toString().slice(-4)}`,
      customer: currentUser ? currentUser.name : 'Guest Traveler',
      item: pkg.title,
      date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      guests,
      amount: pkg.price * guests,
      status: 'Confirmed'
    };
    setBookings((prev) => [booking, ...prev]);
    logActivity(`Booked package "${pkg.title}"`);
    showToast(`Booked "${pkg.title}" successfully!`);
  };

  const login = (email, role = 'User') => {
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    const userObj = existing
      ? {
          ...existing,
          phone: '+91 98765 43210',
          location: 'Bengaluru, India',
          bio: 'Exploring the world with Tripora.'
        }
      : {
          id: `usr-${Date.now()}`,
          name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          email,
          phone: '+91 98765 43210',
          location: 'Bengaluru, India',
          bio: 'Exploring the world with Tripora.',
          role
        };
    setCurrentUser(userObj);
    showToast(`Welcome back, ${userObj.name}!`);
  };

  const register = ({ name, email }) => {
    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: 'User',
      status: 'Active',
      joined: new Date().toISOString().split('T')[0]
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser({
      ...newUser,
      phone: '',
      location: '',
      bio: 'New Tripora traveler.'
    });
    showToast(`Account created! Welcome, ${name}.`);
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('Signed out successfully.');
  };

  const updateProfile = (updates) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
    logActivity('Updated profile settings');
    showToast('Profile saved!');
  };

  // Admin CRUD helpers
  const saveDestination = (data) => {
    if (data.id) {
      setDestinations((prev) => prev.map((d) => (d.id === data.id ? { ...d, ...data } : d)));
      showToast('Destination updated.');
    } else {
      setDestinations((prev) => [
        { ...data, id: `dest-${Date.now()}`, rating: Number(data.rating) || 4.8, reviews: 120 },
        ...prev
      ]);
      showToast('Destination added.');
    }
  };
  const deleteDestination = (id) => {
    setDestinations((prev) => prev.filter((d) => d.id !== id));
    showToast('Destination deleted.');
  };

  const savePackage = (data) => {
    if (data.id) {
      setPackages((prev) => prev.map((p) => (p.id === data.id ? { ...p, ...data } : p)));
      showToast('Package updated.');
    } else {
      setPackages((prev) => [
        { ...data, id: `pkg-${Date.now()}`, rating: Number(data.rating) || 4.8 },
        ...prev
      ]);
      showToast('Package added.');
    }
  };
  const deletePackage = (id) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
    showToast('Package deleted.');
  };

  const saveUser = (data) => {
    if (data.id) {
      setUsers((prev) => prev.map((u) => (u.id === data.id ? { ...u, ...data } : u)));
      showToast('User updated.');
    } else {
      setUsers((prev) => [
        { ...data, id: `usr-${Date.now()}`, joined: new Date().toISOString().split('T')[0] },
        ...prev
      ]);
      showToast('User added.');
    }
  };
  const deleteUser = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    showToast('User removed.');
  };

  const saveBooking = (data) => {
    if (data.id) {
      setBookings((prev) => prev.map((b) => (b.id === data.id ? { ...b, ...data } : b)));
      showToast('Booking updated.');
    } else {
      setBookings((prev) => [{ ...data, id: `bk-${Date.now().toString().slice(-4)}` }, ...prev]);
      showToast('Booking added.');
    }
  };
  const deleteBooking = (id) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    showToast('Booking deleted.');
  };

  return (
    <AppContext.Provider
      value={{
        destinations,
        packages,
        trips,
        users,
        bookings,
        savedIds,
        currentUser,
        activities,
        showToast,
        toggleSaveDestination,
        addTrip,
        updateTrip,
        deleteTrip,
        addBooking,
        login,
        register,
        logout,
        updateProfile,
        saveDestination,
        deleteDestination,
        savePackage,
        deletePackage,
        saveUser,
        deleteUser,
        saveBooking,
        deleteBooking
      }}
    >
      {children}
      {toast && (
        <div className="tripora-toast" role="status" aria-live="polite">
          <i className="bi bi-check-circle-fill text-info fs-5"></i>
          <span>{toast}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
