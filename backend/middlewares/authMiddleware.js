import { verifyToken } from '../utils/auth.js';
import { AppError } from '../utils/AppError.js';

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Provide a Bearer token.', 401));
  }

  const token = header.slice(7).trim();
  try {
    const payload = verifyToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role || 'user',
    };
    return next();
  } catch (error) {
    return next(new AppError(error.message || 'Invalid or expired token', 401));
  }
}
