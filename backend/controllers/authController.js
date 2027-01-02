import { User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { hashPassword, signToken, verifyPassword } from '../utils/auth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (name.length < 2) {
      throw new AppError('Name must be at least 2 characters long', 400);
    }
    if (!EMAIL_RE.test(email)) {
      throw new AppError('Please provide a valid email address', 400);
    }
    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters long', 400);
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'user',
    });

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return res.status(201).json({
      status: 'ok',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await User.findOne({ where: { email } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return res.json({
      status: 'ok',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export async function me(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      throw new AppError('User account not found', 404);
    }

    return res.json({
      status: 'ok',
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}
