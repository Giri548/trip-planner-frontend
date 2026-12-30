import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  initialBookings,
  initialDestinations,
  initialPackages,
  initialTrips,
  initialUsers
} from '../data/sampleData';
import { api, getAuthToken, setAuthToken } from '../services/api';

const AppContext = createContext(null);

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeRole(role) {
  if (!role) return 'User';
  return String(role).toUpperCase() === 'ADMIN' ? 'Admin' : 'User';
}

function normalizeUser(user) {
  if (!user) return null;
  return {
    ...user,
    role: normalizeRole(user.role),
    phone: user.phone || '',
    location: user.location || '',
    bio: user.bio || '',
  };
}

function normalizeBooking(booking) {
  if (!booking) return null;
  return {
    ...booking,
    customer: booking.customer || booking.userName || 'Traveler',
    item: booking.item || booking.packageTitle || 'Travel Package',
    date: booking.date || booking.travelDate || '',
    amount: Number(booking.amount ?? booking.totalAmount ?? 0),
  };
}

function normalizeTrip(trip) {
  if (!trip) return null;
  return {
    ...trip,
    destination: trip.destination || trip.destinationLabel || '',
    budget: Number(trip.budget ?? trip.estimatedBudget ?? 0),
  };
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
  const [apiOnline, setApiOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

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

  // Hydrate catalog and authenticated user data from the Express + MySQL API when available
  useEffect(() => {
    let cancelled = false;

    async function hydrateFromApi() {
      setLoading(true);
      try {
        await api.health();
        if (cancelled) return;
        setApiOnline(true);
        setApiError(null);

        const [destRes, pkgRes] = await Promise.allSettled([
          api.destinations.list({ limit: 50 }),
          api.packages.list({ limit: 50 }),
        ]);

        if (!cancelled && destRes.status === 'fulfilled' && Array.isArray(destRes.value?.data) && destRes.value.data.length > 0) {
          setDestinations(destRes.value.data);
        }
        if (!cancelled && pkgRes.status === 'fulfilled' && Array.isArray(pkgRes.value?.data) && pkgRes.value.data.length > 0) {
          setPackages(pkgRes.value.data);
        }

        const token = getAuthToken();
        if (token) {
          const meRes = await api.auth.me();
          if (!cancelled && meRes?.data) {
            const normalized = normalizeUser(meRes.data);
            setCurrentUser(normalized);
            await hydrateUserResources(normalized);
          }
        }
      } catch {
        // Backend server not reachable — stay cleanly in localStorage fallback mode
        if (!cancelled) {
          setApiOnline(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    async function hydrateUserResources(user) {
      const [tripsRes, bookingsRes, favsRes] = await Promise.allSettled([
        api.trips.list(),
        api.bookings.list(),
        api.favorites.list(),
      ]);

      if (tripsRes.status === 'fulfilled' && Array.isArray(tripsRes.value?.data)) {
        setTrips(tripsRes.value.data.map(normalizeTrip));
      }
      if (bookingsRes.status === 'fulfilled' && Array.isArray(bookingsRes.value?.data)) {
        setBookings(bookingsRes.value.data.map(normalizeBooking));
      }
      if (favsRes.status === 'fulfilled' && Array.isArray(favsRes.value?.data)) {
        setSavedIds(favsRes.value.data.map((d) => d.id));
      }

      if (user?.role === 'Admin') {
        const [usersRes, allBookingsRes] = await Promise.allSettled([
          api.admin.users({ limit: 100 }),
          api.admin.bookings({ limit: 100 }),
        ]);
        if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value?.data)) {
          setUsers(usersRes.value.data.map(normalizeUser));
        }
        if (allBookingsRes.status === 'fulfilled' && Array.isArray(allBookingsRes.value?.data)) {
          setBookings(allBookingsRes.value.data.map(normalizeBooking));
        }
      }
    }

    hydrateFromApi();
    return () => {
      cancelled = true;
    };
  }, []);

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

  const toggleSaveDestination = async (id) => {
    const dest = destinations.find((d) => d.id === id);
    const exists = savedIds.includes(id);

    setSavedIds((prev) => (exists ? prev.filter((item) => item !== id) : [...prev, id]));
    if (apiOnline && getAuthToken() && Number.isInteger(Number(id))) {
      try {
        if (exists) await api.favorites.remove(id);
        else await api.favorites.add(id);
      } catch (err) {
        // Revert optimistic update on server failure
        setSavedIds((prev) => (exists ? [...prev, id] : prev.filter((item) => item !== id)));
        showToast(err.message || 'Unable to update favorites.');
        return;
      }
    }
    if (dest) {
      showToast(exists ? `Removed ${dest.name} from saved` : `Saved ${dest.name} to wishlist`);
      logActivity(exists ? `Removed ${dest.name} from saved list` : `Saved ${dest.name} to wishlist`);
    }
  };

  const addTrip = async (tripData) => {
    if (apiOnline && getAuthToken()) {
      try {
        const res = await api.trips.create({
          title: tripData.title || tripData.destination,
          origin: tripData.origin || '',
          destination: tripData.destination || tripData.destinationLabel,
          startDate: tripData.startDate,
          endDate: tripData.endDate,
          travelers: Number(tripData.travelers) || 1,
          estimatedBudget: Number(tripData.budget ?? tripData.estimatedBudget ?? 0),
          preferences: tripData.preferences || [],
          status: tripData.status || 'Planned',
          notes: tripData.notes || '',
        });
        const created = normalizeTrip(res.data);
        setTrips((prev) => [created, ...prev]);
        logActivity(`Created trip "${created.title || created.destination}"`);
        showToast('Trip created successfully!');
        return created;
      } catch (err) {
        setApiError(err.message);
        showToast(err.message || 'Failed to create trip.');
        throw err;
      }
    }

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

  const updateTrip = async (id, updates) => {
    if (apiOnline && getAuthToken() && Number.isInteger(Number(id))) {
      try {
        const res = await api.trips.update(id, updates);
        const updated = normalizeTrip(res.data);
        setTrips((prev) => prev.map((t) => (t.id === id ? updated : t)));
        logActivity('Updated trip details');
        showToast('Trip updated successfully!');
        return updated;
      } catch (err) {
        showToast(err.message || 'Failed to update trip.');
        throw err;
      }
    }
    setTrips((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    logActivity('Updated trip details');
    showToast('Trip updated successfully!');
    return null;
  };

  const deleteTrip = async (id) => {
    if (apiOnline && getAuthToken() && Number.isInteger(Number(id))) {
      try {
        await api.trips.remove(id);
      } catch (err) {
        showToast(err.message || 'Failed to delete trip.');
        return;
      }
    }
    setTrips((prev) => prev.filter((t) => t.id !== id));
    logActivity('Deleted a planned trip');
    showToast('Trip deleted.');
  };

  const addBooking = async (pkg, guests = 1) => {
    const travelDate = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];

    if (apiOnline && getAuthToken() && Number.isInteger(Number(pkg.id))) {
      try {
        const res = await api.bookings.create({
          packageId: Number(pkg.id),
          travelDate,
          guests: Number(guests) || 1,
        });
        const created = normalizeBooking(res.data);
        setBookings((prev) => [created, ...prev]);
        logActivity(`Booked demo package "${pkg.title}"`);
        showToast(`Demo booking confirmed for "${pkg.title}" (no real payment).`);
        return created;
      } catch (err) {
        showToast(err.message || 'Unable to create booking.');
        return null;
      }
    }

    const booking = {
      id: `bk-${Date.now().toString().slice(-4)}`,
      customer: currentUser ? currentUser.name : 'Guest Traveler',
      item: pkg.title,
      date: travelDate,
      guests,
      amount: pkg.price * guests,
      status: 'Confirmed',
      isDemo: true
    };
    setBookings((prev) => [booking, ...prev]);
    logActivity(`Booked package "${pkg.title}"`);
    showToast(`Booked "${pkg.title}" successfully!`);
    return booking;
  };

  const login = async (email, passwordOrRole = 'User', maybeRole) => {
    const hasPassword = maybeRole !== undefined || (passwordOrRole !== 'User' && passwordOrRole !== 'Admin');
    const password = hasPassword ? passwordOrRole : '';
    const requestedRole = hasPassword ? maybeRole : passwordOrRole;

    if (apiOnline && password) {
      try {
        const res = await api.auth.login({ email, password });
        const { token, user } = res.data;
        setAuthToken(token);
        const normalized = normalizeUser(user);
        setCurrentUser(normalized);
        setApiError(null);

        const [tripsRes, bookingsRes, favsRes] = await Promise.allSettled([
          api.trips.list(),
          api.bookings.list(),
          api.favorites.list(),
        ]);
        if (tripsRes.status === 'fulfilled' && Array.isArray(tripsRes.value?.data)) {
          setTrips(tripsRes.value.data.map(normalizeTrip));
        }
        if (bookingsRes.status === 'fulfilled' && Array.isArray(bookingsRes.value?.data)) {
          setBookings(bookingsRes.value.data.map(normalizeBooking));
        }
        if (favsRes.status === 'fulfilled' && Array.isArray(favsRes.value?.data)) {
          setSavedIds(favsRes.value.data.map((d) => d.id));
        }

        showToast(`Welcome back, ${normalized.name}!`);
        return normalized;
      } catch (err) {
        if (err.status !== 0) {
          setApiError(err.message);
          throw err;
        }
        setApiOnline(false);
      }
    }

    // Offline fallback mode when backend server is unreachable
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    const userObj = existing
      ? {
          ...existing,
          phone: existing.phone || '+91 98765 43210',
          location: existing.location || 'Bengaluru, India',
          bio: existing.bio || 'Exploring the world with Tripora.',
          role: requestedRole || existing.role || 'User',
        }
      : {
          id: `usr-${Date.now()}`,
          name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          email,
          phone: '+91 98765 43210',
          location: 'Bengaluru, India',
          bio: 'Exploring the world with Tripora.',
          role: requestedRole || 'User',
        };
    setCurrentUser(userObj);
    showToast(`Welcome back, ${userObj.name}!`);
    return userObj;
  };

  const register = async ({ name, email, password }) => {
    if (apiOnline && password) {
      try {
        const res = await api.auth.register({ name, email, password });
        const { token, user } = res.data;
        setAuthToken(token);
        const normalized = normalizeUser(user);
        setUsers((prev) => [normalized, ...prev]);
        setCurrentUser(normalized);
        setApiError(null);
        showToast(`Account created! Welcome, ${normalized.name}.`);
        return normalized;
      } catch (err) {
        if (err.status !== 0) {
          setApiError(err.message);
          throw err;
        }
        setApiOnline(false);
      }
    }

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
    return newUser;
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    showToast('Signed out successfully.');
  };

  const updateProfile = async (updates) => {
    if (apiOnline && getAuthToken()) {
      try {
        const res = await api.auth.updateProfile(updates);
        setCurrentUser(normalizeUser(res.data));
        logActivity('Updated profile settings');
        showToast('Profile saved!');
        return;
      } catch (err) {
        showToast(err.message || 'Unable to update profile.');
        return;
      }
    }
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
    logActivity('Updated profile settings');
    showToast('Profile saved!');
  };

  // Admin CRUD helpers
  const saveDestination = async (data) => {
    if (apiOnline && getAuthToken() && currentUser?.role === 'Admin') {
      try {
        if (data.id && Number.isInteger(Number(data.id))) {
          const res = await api.destinations.update(data.id, data);
          setDestinations((prev) => prev.map((d) => (d.id === data.id ? res.data : d)));
          showToast('Destination updated.');
        } else {
          const res = await api.destinations.create(data);
          setDestinations((prev) => [res.data, ...prev]);
          showToast('Destination added.');
        }
        return;
      } catch (err) {
        showToast(err.message || 'Failed to save destination.');
        return;
      }
    }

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
  const deleteDestination = async (id) => {
    if (apiOnline && getAuthToken() && currentUser?.role === 'Admin' && Number.isInteger(Number(id))) {
      try {
        await api.destinations.remove(id);
      } catch (err) {
        showToast(err.message || 'Failed to delete destination.');
        return;
      }
    }
    setDestinations((prev) => prev.filter((d) => d.id !== id));
    showToast('Destination deleted.');
  };

  const savePackage = async (data) => {
    if (apiOnline && getAuthToken() && currentUser?.role === 'Admin') {
      try {
        if (data.id && Number.isInteger(Number(data.id))) {
          const res = await api.packages.update(data.id, data);
          setPackages((prev) => prev.map((p) => (p.id === data.id ? res.data : p)));
          showToast('Package updated.');
        } else {
          const res = await api.packages.create(data);
          setPackages((prev) => [res.data, ...prev]);
          showToast('Package added.');
        }
        return;
      } catch (err) {
        showToast(err.message || 'Failed to save package.');
        return;
      }
    }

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
  const deletePackage = async (id) => {
    if (apiOnline && getAuthToken() && currentUser?.role === 'Admin' && Number.isInteger(Number(id))) {
      try {
        await api.packages.remove(id);
      } catch (err) {
        showToast(err.message || 'Failed to delete package.');
        return;
      }
    }
    setPackages((prev) => prev.filter((p) => p.id !== id));
    showToast('Package deleted.');
  };

  const saveUser = async (data) => {
    if (apiOnline && getAuthToken() && currentUser?.role === 'Admin' && data.id && Number.isInteger(Number(data.id))) {
      try {
        if (data.role) {
          const apiRole = String(data.role).toUpperCase() === 'ADMIN' ? 'ADMIN' : 'USER';
          await api.admin.updateUserRole(data.id, apiRole);
        }
        if (data.status) {
          await api.admin.updateUserStatus(data.id, data.status);
        }
        setUsers((prev) => prev.map((u) => (u.id === data.id ? normalizeUser({ ...u, ...data }) : u)));
        showToast('User updated.');
        return;
      } catch (err) {
        showToast(err.message || 'Failed to update user.');
        return;
      }
    }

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

  const saveBooking = async (data) => {
    if (apiOnline && getAuthToken() && currentUser?.role === 'Admin' && data.id && Number.isInteger(Number(data.id)) && data.status) {
      try {
        const res = await api.bookings.updateStatus(data.id, data.status);
        setBookings((prev) => prev.map((b) => (b.id === data.id ? normalizeBooking(res.data) : b)));
        showToast('Booking updated.');
        return;
      } catch (err) {
        showToast(err.message || 'Failed to update booking.');
        return;
      }
    }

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
        apiOnline,
        loading,
        apiError,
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
