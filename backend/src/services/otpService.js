import crypto from 'crypto';

// Generates a cryptographically random 6-digit numeric OTP string.
export function generateSixDigitOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

// Validates basic email format before sending verification codes.
export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

// Hashes an OTP bound to normalized email using HMAC-SHA256.
export function hashOtp(email, otp, secret = process.env.JWT_SECRET || 'aptify-otp-secret') {
  return crypto
    .createHmac('sha256', secret)
    .update(`${String(email).toLowerCase().trim()}:${String(otp).trim()}`)
    .digest('hex');
}

// Performs constant-time comparison against the stored OTP HMAC hash.
export function verifyOtpHash(email, otp, expectedHash, secret = process.env.JWT_SECRET || 'aptify-otp-secret') {
  const actual = Buffer.from(hashOtp(email, otp, secret), 'hex');
  const expected = Buffer.from(String(expectedHash || ''), 'hex');
  if (actual.length === 0 || actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}
