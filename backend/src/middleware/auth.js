import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verifies the HTTP-only JWT cookie and attaches the user to req.user.
export async function requireAuth(req, res, next) {
  try {
    const token =
      req.cookies?.aptify_token ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice(7)
        : null);

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash').lean();
    if (!user) {
      return res.status(401).json({ message: 'User session is no longer valid' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

// Restricts access to routes based on user role ('student' or 'admin').
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }
    next();
  };
}

