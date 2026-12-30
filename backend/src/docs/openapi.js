export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Tripora – Smart Travel Planner API',
    version: '1.0.0',
    description:
      'REST API for Tripora built with Node.js, Express, MySQL, JWT, and bcrypt. Bookings are explicitly demo-only with no real payment processing.',
  },
  servers: [{ url: 'http://localhost:5000/api', description: 'Local development server' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health': {
      get: { summary: 'API and database health check', responses: { 200: { description: 'OK' } } },
    },
    '/auth/register': {
      post: { summary: 'Register a new USER account', responses: { 201: { description: 'Registered' }, 400: { description: 'Validation error' }, 409: { description: 'Email exists' } } },
    },
    '/auth/login': {
      post: { summary: 'Authenticate and receive JWT access token', responses: { 200: { description: 'Authenticated' }, 401: { description: 'Invalid credentials' } } },
    },
    '/auth/me': {
      get: { summary: 'Get authenticated user profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Profile' }, 401: { description: 'Unauthorized' } } },
      put: { summary: 'Update authenticated user profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/auth/change-password': {
      put: { summary: 'Change authenticated user password', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Password updated' } } },
    },
    '/destinations': {
      get: { summary: 'Search, filter, sort, and paginate destinations', responses: { 200: { description: 'Destination list' } } },
      post: { summary: 'Admin: create destination', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' }, 403: { description: 'Admin only' } } },
    },
    '/destinations/{id}': {
      get: { summary: 'Get destination by ID', responses: { 200: { description: 'Destination details' }, 404: { description: 'Not found' } } },
      put: { summary: 'Admin: update destination', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Admin: delete destination', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Deleted' } } },
    },
    '/packages': {
      get: { summary: 'Search, filter, sort, and paginate travel packages', responses: { 200: { description: 'Package list' } } },
      post: { summary: 'Admin: create package', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/packages/{id}': {
      get: { summary: 'Get travel package by ID', responses: { 200: { description: 'Package details' } } },
      put: { summary: 'Admin: update package', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Admin: delete package', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Deleted' } } },
    },
    '/trips': {
      get: { summary: 'List logged-in user trips', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Trips list' } } },
      post: { summary: 'Create a trip with computed duration and budget', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/trips/{id}': {
      get: { summary: 'Get owned trip with itinerary', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Trip details' }, 403: { description: 'Forbidden' } } },
      put: { summary: 'Update owned trip', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Delete owned trip', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Deleted' } } },
    },
    '/trips/{tripId}/itinerary': {
      get: { summary: 'List itinerary items for owned trip', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Itinerary items' } } },
      post: { summary: 'Add itinerary item to owned trip', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/trips/{tripId}/itinerary/{itemId}': {
      put: { summary: 'Update itinerary item', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Delete itinerary item', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Deleted' } } },
    },
    '/favorites': {
      get: { summary: 'List saved favorite destinations', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Favorites list' } } },
    },
    '/favorites/{destinationId}': {
      post: { summary: 'Save destination to favorites', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Saved' } } },
      delete: { summary: 'Remove destination from favorites', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Removed' } } },
    },
    '/bookings': {
      get: { summary: 'List logged-in user demo bookings', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Bookings list' } } },
      post: { summary: 'Create demo booking (no real payment)', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Confirmed demo booking' } } },
    },
    '/bookings/{id}/cancel': {
      patch: { summary: 'Cancel owned booking', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cancelled' } } },
    },
    '/bookings/{id}/status': {
      patch: { summary: 'Admin: update booking status', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/reviews/destination/{destinationId}': {
      get: { summary: 'List visible reviews for a destination', responses: { 200: { description: 'Reviews list' } } },
    },
    '/reviews': {
      post: { summary: 'Submit a review (one per user per destination)', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Submitted' } } },
    },
    '/reviews/{id}': {
      put: { summary: 'Update own review', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Delete own review', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Deleted' } } },
    },
    '/contact': {
      post: { summary: 'Submit a public contact message', responses: { 201: { description: 'Submitted' } } },
    },
    '/admin/stats': {
      get: { summary: 'Admin: dashboard overview metrics', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Stats' }, 403: { description: 'Admin only' } } },
    },
    '/admin/users': {
      get: { summary: 'Admin: list/search users', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Users' } } },
    },
    '/admin/users/{id}/role': {
      patch: { summary: 'Admin: update user role', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/admin/users/{id}/status': {
      patch: { summary: 'Admin: activate or deactivate user', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/admin/bookings': {
      get: { summary: 'Admin: list all bookings', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Bookings' } } },
    },
    '/admin/reviews': {
      get: { summary: 'Admin: list all reviews for moderation', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Reviews' } } },
    },
    '/admin/reviews/{id}/status': {
      patch: { summary: 'Admin: show or hide a review', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/admin/messages': {
      get: { summary: 'Admin: list contact messages', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Messages' } } },
    },
    '/admin/messages/{id}/status': {
      patch: { summary: 'Admin: update contact message status', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/admin/logs': {
      get: { summary: 'Admin: list activity logs', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Logs' } } },
    },
  },
};
