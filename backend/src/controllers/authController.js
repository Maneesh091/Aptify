import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import EmailOtp from '../models/EmailOtp.js';
import { sendOtpEmail } from '../services/emailService.js';
import { generateSixDigitOtp, hashOtp, isValidEmail, verifyOtpHash } from '../services/otpService.js';

const COOKIE_NAME = 'aptify_token';
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const ALLOWED_AVATAR_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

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
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || '',
    isEmailVerified: Boolean(user.isEmailVerified),
  };
}

// Validates signup details and emails a 6-digit verification OTP.
export async function requestRegisterOtp(req, res, next) {
  try {
    const { name, email, password, role = 'student' } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();

    if (!name?.trim() || !isValidEmail(normalizedEmail) || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and 6+ char password are required' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const existingOtp = await EmailOtp.findOne({ email: normalizedEmail });
    if (existingOtp && Date.now() - new Date(existingOtp.lastSentAt).getTime() < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil(
        (RESEND_COOLDOWN_MS - (Date.now() - new Date(existingOtp.lastSentAt).getTime())) / 1000
      );
      return res.status(429).json({ message: `Please wait ${waitSeconds}s before requesting another code` });
    }

    const otp = generateSixDigitOtp();
    const otpHash = hashOtp(normalizedEmail, otp);
    const passwordHash = await bcrypt.hash(password, 10);
    const safeRole = role === 'admin' ? 'admin' : 'student';

    await sendOtpEmail({ to: normalizedEmail, name: name.trim(), otp });

    await EmailOtp.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $set: {
          name: name.trim(),
          passwordHash,
          role: safeRole,
          otpHash,
          attempts: 0,
          lastSentAt: new Date(),
          expiresAt: new Date(Date.now() + OTP_TTL_MS),
        },
      },
      { upsert: true, new: true }
    );

    res.json({ message: 'Verification code sent to your email', expiresInSeconds: OTP_TTL_MS / 1000 });
  } catch (err) {
    next(err);
  }
}

// Verifies the 6-digit OTP, creates the verified user, and signs them in via JWT cookie.
export async function verifyRegisterOtp(req, res, next) {
  try {
    const normalizedEmail = String(req.body.email || '').toLowerCase().trim();
    const otp = String(req.body.otp || '').trim();

    if (!isValidEmail(normalizedEmail) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: 'Valid email and 6-digit verification code are required' });
    }

    const record = await EmailOtp.findOne({ email: normalizedEmail });
    if (!record || new Date(record.expiresAt).getTime() <= Date.now()) {
      if (record) await EmailOtp.deleteOne({ _id: record._id });
      return res.status(400).json({ message: 'Verification code expired or not found. Please request a new one.' });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await EmailOtp.deleteOne({ _id: record._id });
      return res.status(429).json({ message: 'Too many incorrect attempts. Please request a new code.' });
    }

    if (!verifyOtpHash(normalizedEmail, otp, record.otpHash)) {
      const nextAttempts = record.attempts + 1;
      await EmailOtp.updateOne({ _id: record._id }, { $set: { attempts: nextAttempts } });
      const remaining = Math.max(0, MAX_OTP_ATTEMPTS - nextAttempts);
      return res.status(400).json({
        message: remaining > 0 ? `Invalid code (${remaining} attempt${remaining === 1 ? '' : 's'} left)` : 'Invalid code. Please request a new one.',
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      await EmailOtp.deleteOne({ _id: record._id });
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: record.name,
      email: record.email,
      passwordHash: record.passwordHash,
      role: record.role,
      isEmailVerified: true,
    });

    await EmailOtp.deleteOne({ _id: record._id });
    issueAuthCookie(res, user);
    res.status(201).json({ user: toSafeUser(user) });
  } catch (err) {
    next(err);
  }
}

// Requires email OTP verification before account creation.
export function register(_req, res) {
  res.status(400).json({ message: 'Email OTP verification is required to create an account' });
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

// Saves an uploaded JPG/PNG/WebP profile photo onto the authenticated user's record.
export async function uploadAvatar(req, res, next) {
  try {
    const contentType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!ALLOWED_AVATAR_MIME.has(contentType)) {
      return res.status(400).json({ message: 'Please upload a valid JPG, PNG, or WebP image.' });
    }
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ message: 'Image file is empty or unreadable.' });
    }
    if (req.body.length > MAX_AVATAR_BYTES) {
      return res.status(400).json({ message: 'Image must be 2 MB or smaller.' });
    }

    const dataUri = `data:${contentType};base64,${req.body.toString('base64')}`;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { avatar: dataUri } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'User not found' });

    res.json({ user: toSafeUser(updated) });
  } catch (err) {
    next(err);
  }
}

// Removes the authenticated user's profile photo.
export async function removeAvatar(req, res, next) {
  try {
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { avatar: '' } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'User not found' });

    res.json({ user: toSafeUser(updated) });
  } catch (err) {
    next(err);
  }
}
