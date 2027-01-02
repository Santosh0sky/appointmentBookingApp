export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Appointment Booking System API',
    version: '2.0.0',
    description:
      'Full-stack REST API with JWT authentication, Sequelize ORM (MySQL), search, status filtering, pagination, and centralized error handling.',
  },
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
      get: { summary: 'Database connectivity health check', responses: { 200: { description: 'OK' } } },
    },
    '/api/auth/register': {
      post: { summary: 'Register a new user and issue JWT', responses: { 201: { description: 'Created' } } },
    },
    '/api/auth/login': {
      post: { summary: 'Authenticate user and issue JWT', responses: { 200: { description: 'OK' } } },
    },
    '/api/auth/me': {
      get: {
        summary: 'Get authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'OK' } },
      },
    },
    '/api/appointments': {
      get: {
        summary: 'List appointments with search, status filter, pagination, and summary stats',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'OK' } },
      },
      post: {
        summary: 'Create a new appointment',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Created' } },
      },
    },
    '/api/appointments/{id}': {
      put: {
        summary: 'Update an appointment',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'OK' } },
      },
      delete: {
        summary: 'Delete an appointment',
        security: [{ bearerAuth: [] }],
        responses: { 204: { description: 'No Content' } },
      },
    },
    '/api/appointments/{id}/status': {
      patch: {
        summary: 'Update appointment status (scheduled | completed | cancelled)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'OK' } },
      },
    },
  },
};
