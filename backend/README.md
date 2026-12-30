# Tripora Backend API

REST API backend for **Tripora – Smart Travel Planner**, built with Node.js, Express, MySQL (`mysql2`), JWT authentication, and `bcryptjs`.

## Stack

- **Runtime:** Node.js (ESM)
- **Framework:** Express 4
- **Database:** MySQL 8+ via `mysql2/promise`
- **Security:** `helmet`, `cors`, `express-rate-limit`, `bcryptjs` (12 salt rounds), JWT access tokens (`issuer: tripora-api`), `express-validator`
- **Testing:** Built-in `node:test` runner + `supertest`

## Folder Structure

```text
backend/
├── database/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   ├── migrate.js
│   └── seed.js
├── src/
│   ├── config/         # env.js, db.js
│   ├── controllers/    # HTTP request/response handlers
│   ├── docs/           # OpenAPI 3 specification (served at /api/docs.json)
│   ├── middleware/     # auth.js, errorHandler.js, validate.js
│   ├── models/         # Parameterized MySQL data access
│   ├── routes/         # Express route modules
│   ├── services/       # Business logic & ownership checks
│   ├── utils/          # AppError, asyncHandler, pagination, slug, password, jwt
│   ├── validators/     # express-validator rules
│   ├── app.js
│   └── server.js
├── tests/              # Unit, service, and API integration tests
├── .env.example
├── .gitignore
└── package.json
```

## Setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create a local environment file from the template:

```bash
cp .env.example .env
```

3. Configure required variables in `.env`:

- `JWT_SECRET`: random string with **at least 32 characters** (server fails fast otherwise)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `CLIENT_ORIGIN`: comma-separated allowed frontend origin(s) (default `http://localhost:5173`)
- `SEED_ADMIN_PASSWORD`, `SEED_USER_PASSWORD`: passwords used by `npm run seed` (never hardcoded)

Never commit `.env` files or real credentials.

4. Create the MySQL database, run migrations, and seed sample data:

```bash
npm run migrate
npm run seed
```

5. Start the server:

```bash
npm run dev    # watch mode
npm start      # production mode
```

Default URL: `http://localhost:5000/api`
OpenAPI JSON spec: `http://localhost:5000/api/docs.json`

## API Endpoints

### Public
- `GET /api/health` — service and database connectivity check
- `GET /api/docs.json` — OpenAPI 3.0.3 specification
- `POST /api/auth/register` — register account (always assigned `USER` role)
- `POST /api/auth/login` — authenticate and receive JWT bearer token
- `GET /api/destinations` — search, filter (`region`, `category`, `minPrice`, `maxPrice`, `popular`), sort, paginate
- `GET /api/destinations/:id` — destination details
- `GET /api/packages` — search, filter (`category`, `minPrice`, `maxPrice`, `featured`, `destinationId`), sort, paginate
- `GET /api/packages/:id` — package details
- `GET /api/reviews/destination/:destinationId` — list visible destination reviews
- `POST /api/contact` — submit contact inquiry (rate-limited)

### Authenticated (`USER` or `ADMIN`)
- `GET /api/auth/me` — current user profile
- `PUT /api/auth/me` — update profile fields
- `PUT /api/auth/change-password` — change password (verifies current password)
- `GET /api/trips` — list own trips
- `GET /api/trips/:id` — get own trip with itinerary & computed duration/budget
- `POST /api/trips` — create trip
- `PUT /api/trips/:id` — update own trip
- `DELETE /api/trips/:id` — delete own trip
- `GET/POST /api/trips/:tripId/itinerary` — list/add itinerary items (owner or admin)
- `PUT/DELETE /api/trips/:tripId/itinerary/:itemId` — update/delete itinerary item
- `GET /api/favorites` — list saved destinations
- `POST/DELETE /api/favorites/:destinationId` — save/remove destination
- `GET /api/bookings` — list own demo bookings
- `GET /api/bookings/:id` — get own booking
- `POST /api/bookings` — create **demo** booking (`isDemo: true`, server-computed total)
- `PATCH /api/bookings/:id/cancel` — cancel own booking
- `POST /api/reviews` — submit review (one per user per destination)
- `PUT/DELETE /api/reviews/:id` — update/delete own review

### Admin Only (`ADMIN`)
- `POST/PUT/DELETE /api/destinations` — manage destinations (logged)
- `POST/PUT/DELETE /api/packages` — manage packages (logged)
- `PATCH /api/bookings/:id/status` — update booking status (logged)
- `GET /api/admin/stats` — overview counts and estimated demo revenue
- `GET /api/admin/users` — list/search users
- `PATCH /api/admin/users/:id/role` — change user role (self-demotion blocked)
- `PATCH /api/admin/users/:id/status` — activate/deactivate user (self-deactivation blocked)
- `GET /api/admin/bookings` — list all bookings
- `GET /api/admin/reviews` — list all reviews for moderation
- `PATCH /api/admin/reviews/:id/status` — set review `Visible` or `Hidden`
- `GET /api/admin/messages` — list contact messages
- `PATCH /api/admin/messages/:id/status` — mark `Open` or `Resolved`
- `GET /api/admin/logs` — view admin activity audit logs

## Example Requests

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Meera Rao","email":"meera@example.com","password":"StrongPassword123"}'
```

### Response (`201 Created`)
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "token": "<jwt>",
    "user": { "id": 3, "name": "Meera Rao", "email": "meera@example.com", "role": "USER", "status": "Active" }
  }
}
```

### Error Format
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [{ "field": "email", "message": "Please provide a valid email address." }]
}
```

## Testing

```bash
npm test
```

Unit, service, and `supertest` API tests run without needing live MySQL credentials using dependency-injected mock repositories.

## Known Limitations & Production Notes

- **Demo bookings only:** No real payment gateway is integrated. Bookings store `is_demo = 1` and compute totals server-side from package price × guests.
- **Token storage:** Access tokens are stateless JWTs. For strict production deployments, pair short-lived access tokens with HttpOnly refresh cookies, token revocation lists, HTTPS enforcement, and centralized audit logging.
- **Database migrations:** Run `npm run migrate` once MySQL credentials are configured in `.env`.
