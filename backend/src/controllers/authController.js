import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const COOKIE_NAME = 'aptify_token';

function issueAuthCookie(res, user) {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function toSafeUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

// Registers a new Student or Admin account and signs them in via JWT cookie.
export async function register(req, res, next) {
  try {
    const { name, email, password, role = 'student' } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and 6+ char password are required' });
    }

    const safeRole = role === 'admin' ? 'admin' : 'student';
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: safeRole,
    });

    issueAuthCookie(res, user);
    res.status(201).json({ user: toSafeUser(user) });
  } catch (err) {
    next(err);
  }
}

// Authenticates an existing user and issues an HTTP-only JWT cookie.
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    issueAuthCookie(res, user);
    res.json({ user: toSafeUser(user) });
  } catch (err) {
    next(err);
  }
}

// Returns the currently logged-in user profile.
export function getMe(req, res) {
  res.json({ user: toSafeUser(req.user) });
}

// Clears the auth cookie to sign the user out.
export function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax' });
  res.json({ message: 'Signed out' });
}

