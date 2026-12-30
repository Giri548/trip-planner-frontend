# Tripora – Smart Travel Planner (Full-Stack)

Full-stack smart travel planning application combining the **React + Bootstrap 5** frontend with a layered **Node.js + Express + MySQL** REST API backend.

## Architecture

```text
trip-planner-frontend/
├── frontend/    # React 18, Vite 6, Bootstrap 5, React Router 6
└── backend/     # Express 4, MySQL2, JWT, bcryptjs, Helmet, express-validator, OpenAPI 3
```

## Features

### Frontend (`frontend/`)
- Home page with hero search, popular destinations, featured packages, and reviews
- Explore Destinations with live search, category/region filters, and price slider (in ₹ INR)
- Smart Trip Planner & My Trips with backend API sync and graceful offline fallback
- User Dashboard, Profile Settings, and saved Favorites
- Admin Dashboard with full CRUD management
- Login, Registration, About Us, Contact Us, and Travel Packages pages
- Reusable API client (`frontend/src/services/api.js`) driven by `VITE_API_BASE_URL`

### Backend (`backend/`)
- Relational MySQL schema with **11 tables** (users, user_profiles, destinations, travel_packages, trips, trip_itinerary, bookings, reviews, favorites, contact_messages, admin_activity_logs)
- Environment-driven migrations & seed scripts (`npm run migrate`, `npm run seed`)
- JWT authentication (`USER` / `ADMIN` RBAC), `bcryptjs` password hashing, rate limiting, Helmet, strict CORS
- Full CRUD APIs for Destinations, Packages, Trips, Itinerary, Favorites, Demo Bookings, Reviews, Contact, and Admin moderation/audit logs
- OpenAPI 3 specification served at `GET /api/docs.json`

See [`backend/README.md`](backend/README.md) for complete API endpoints, request examples, and security notes.

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # configure JWT_SECRET (>= 32 chars) and MySQL credentials
npm run migrate
npm run seed
npm run dev            # http://localhost:5000/api
```

### 2. Frontend
```bash
cd frontend
npm ci
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:5000/api
npm run dev            # http://localhost:5173
```

## Testing & Verification

```bash
# Backend unit, auth, service, and supertest API tests
cd backend && npm test

# Frontend API client tests and production build
cd frontend && npm test && npm run build
```

## Security & Demo Notes
- **Never commit `.env` files** or real credentials. Only sanitized `.env.example` templates are tracked.
- **Bookings are demo-only:** No real payment processing is integrated (`isDemo: true`, server-calculated totals).
- **Offline fallback:** If the backend server is unreachable, the frontend falls back to local demo data and `localStorage` so UI browsing remains functional. When the backend is reachable, authentication failures (`401`/`403`) are enforced and displayed inline.
