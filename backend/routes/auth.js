/**
 * Authentication Routes
 * Handles email + OTP (one-time passcode) customer login
 */

const express = require('express');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');

const router = express.Router();

// ==================== CONSTANTS ====================

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_COOLDOWN_MS = 60 * 1000; // 1 minute between resends
const OTP_MAX_ATTEMPTS = 5; // max wrong guesses before OTP is invalidated
const OTP_LENGTH = 6; // digit count

// ==================== IN-MEMORY STORES ====================
// In production, replace these with a Redis or database-backed store.

/** @type {Map<string, { hash: string, salt: string, expiresAt: number, attempts: number }>} */
const otpStore = new Map();

/** @type {Map<string, number>} email -> timestamp of last OTP send */
const cooldownStore = new Map();

// ==================== HELPERS ====================

/**
 * Generate a cryptographically secure OTP_LENGTH-digit OTP.
 * @returns {string}
 */
function generateOTP() {
  const min = Math.pow(10, OTP_LENGTH - 1);
  const max = Math.pow(10, OTP_LENGTH);
  return crypto.randomInt(min, max).toString().padStart(OTP_LENGTH, '0');
}

/**
 * Validate an email address.
 * Uses a simple bounded regex (avoids ReDoS) plus a max-length guard.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return (
    typeof email === 'string' &&
    email.length <= 254 &&
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
  );
}

/**
 * Hash an OTP with a random salt using SHA-256.
 * @param {string} otp
 * @returns {{ hash: string, salt: string }}
 */
function hashOTP(otp) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(otp + salt).digest('hex');
  return { hash, salt };
}

/**
 * Constant-time OTP verification.
 * @param {string} otp - Plain-text OTP submitted by user
 * @param {string} hash - Stored hash
 * @param {string} salt - Stored salt
 * @returns {boolean}
 */
function verifyOTPHash(otp, hash, salt) {
  const computedHash = crypto.createHash('sha256').update(otp + salt).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(computedHash, 'hex'));
  } catch {
    return false;
  }
}

/**
 * Create a nodemailer transporter from environment variables.
 */
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Send the OTP email using nodemailer.
 * Falls back to console logging when SMTP credentials are absent (development).
 * @param {string} email - Recipient email
 * @param {string} otp - Plain-text OTP to send
 * @returns {Promise<void>}
 */
async function sendOTPEmail(email, otp) {
  const fromName = process.env.EMAIL_FROM_NAME || 'KalaKruti Anand';
  const fromAddress = process.env.SMTP_USER || process.env.EMAIL_FROM || 'noreply@kalakrutianand.com';

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    // Development fallback – log the code instead of sending
    console.log(`\n📧 [DEV] OTP for ${email}: ${otp}\n`);
    return;
  }

  const transporter = createTransporter();

  await transporter.sendMail({
    from: `"${fromName}" <${fromAddress}>`,
    to: email,
    subject: 'Your KalaKruti Anand Login Code',
    text: `Your one-time login code is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #333;">
        <h2 style="color: #8d4d70;">✨ KalaKruti Anand Login</h2>
        <p>Your one-time login code is:</p>
        <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #8d4d70;
                    padding: 20px; background: #f9f0f5; border-radius: 8px; text-align: center;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 14px;">This code expires in <strong>10 minutes</strong>.</p>
        <p style="color: #999; font-size: 12px;">If you did not request this code, please ignore this email.</p>
      </div>
    `,
  });
}

// ==================== RATE LIMITERS ====================

// Per-IP limiter for OTP send (prevents one IP from flooding many emails)
const otpSendIPLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, error: 'Too many OTP requests from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Per-IP limiter for OTP verify
const otpVerifyIPLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, error: 'Too many verification attempts from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// ==================== ROUTES ====================

/**
 * POST /api/auth/otp/send
 * Body: { email }
 * Generates an OTP, stores a hash, and emails the code to the user.
 */
router.post('/send', otpSendIPLimiter, async (req, res) => {
  const { email } = req.body;

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ success: false, error: 'A valid email address is required.' });
  }

  const emailKey = email.toLowerCase().trim();

  // Enforce per-email cooldown
  const lastSent = cooldownStore.get(emailKey);
  if (lastSent && Date.now() - lastSent < OTP_COOLDOWN_MS) {
    const cooldownSeconds = Math.ceil((OTP_COOLDOWN_MS - (Date.now() - lastSent)) / 1000);
    return res.status(429).json({
      success: false,
      error: `Please wait ${cooldownSeconds} second(s) before requesting another code.`,
      cooldownSeconds,
    });
  }

  const otp = generateOTP();
  const { hash, salt } = hashOTP(otp);

  otpStore.set(emailKey, {
    hash,
    salt,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  });

  cooldownStore.set(emailKey, Date.now());

  try {
    await sendOTPEmail(emailKey, otp);
    console.log(`✅ OTP sent to ${emailKey}`);
    return res.json({ success: true, message: 'Verification code sent to your email.' });
  } catch (error) {
    console.error('❌ Failed to send OTP email:', error);
    // Roll back so the user can retry immediately
    otpStore.delete(emailKey);
    cooldownStore.delete(emailKey);
    return res.status(500).json({ success: false, error: 'Failed to send verification code. Please try again.' });
  }
});

/**
 * POST /api/auth/otp/verify
 * Body: { email, otp }
 * Verifies the submitted OTP and returns a session token on success.
 */
router.post('/verify', otpVerifyIPLimiter, async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, error: 'Email and verification code are required.' });
  }

  // Basic input sanitization
  const otpCode = String(otp).trim();
  if (!/^\d+$/.test(otpCode) || otpCode.length !== OTP_LENGTH) {
    return res.status(400).json({ success: false, error: `Verification code must be a ${OTP_LENGTH}-digit number.` });
  }

  const emailKey = email.toLowerCase().trim();
  const stored = otpStore.get(emailKey);

  if (!stored) {
    return res.status(400).json({
      success: false,
      error: 'No verification code found for this email. Please request a new code.',
    });
  }

  if (Date.now() > stored.expiresAt) {
    otpStore.delete(emailKey);
    return res.status(400).json({
      success: false,
      error: 'Verification code has expired. Please request a new code.',
    });
  }

  if (stored.attempts >= OTP_MAX_ATTEMPTS) {
    otpStore.delete(emailKey);
    return res.status(400).json({
      success: false,
      error: 'Too many failed attempts. Please request a new code.',
    });
  }

  if (!verifyOTPHash(otpCode, stored.hash, stored.salt)) {
    // Increment attempt counter only on failure
    stored.attempts += 1;
    const attemptsLeft = OTP_MAX_ATTEMPTS - stored.attempts;
    const message =
      attemptsLeft > 0
        ? `Incorrect code. ${attemptsLeft} attempt(s) remaining.`
        : 'Incorrect code. No attempts remaining. Please request a new code.';
    if (attemptsLeft <= 0) {
      otpStore.delete(emailKey);
    }
    return res.status(400).json({ success: false, error: message });
  }

  // OTP verified – single use, remove immediately
  otpStore.delete(emailKey);
  // Allow the email to request a new OTP right away after successful login
  cooldownStore.delete(emailKey);

  // Issue a session token.
  // NOTE: This is a placeholder. In production, replace with a signed JWT or a
  // server-side session stored in a database/Redis, and validate it on every
  // protected request.
  const sessionToken = crypto.randomBytes(32).toString('hex');

  console.log(`✅ OTP verified for ${emailKey}`);

  return res.json({
    success: true,
    message: 'Login successful.',
    token: sessionToken,
    user: {
      email: emailKey,
    },
  });
});

module.exports = router;
module.exports._otpStore = otpStore; // exposed for tests only
module.exports._cooldownStore = cooldownStore; // exposed for tests only
module.exports._OTP_COOLDOWN_MS = OTP_COOLDOWN_MS;
module.exports._OTP_TTL_MS = OTP_TTL_MS;
module.exports._generateOTP = generateOTP;
module.exports._hashOTP = hashOTP;
module.exports._verifyOTPHash = verifyOTPHash;
