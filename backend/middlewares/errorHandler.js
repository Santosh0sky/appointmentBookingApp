export function notFoundHandler(req, res) {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'SequelizeValidationError') {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      details: err.errors.map((e) => e.message),
    });
  }

  if (err?.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      status: 'error',
      message: 'A record with this unique value already exists',
      details: err.errors.map((e) => e.message),
    });
  }

  const statusCode = err?.statusCode || 500;
  return res.status(statusCode).json({
    status: 'error',
    message: err?.message || 'Internal server error',
    ...(err?.details ? { details: err.details } : {}),
  });
}
