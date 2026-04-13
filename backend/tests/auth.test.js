/**
 * OTP Authentication Tests
 * Tests for /api/auth/otp/send and /api/auth/otp/verify endpoints
 */

const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');

// Load the router and internal helpers (exposed for testing)
const authRouter = require('../routes/auth');
const {
  _otpStore: otpStore,
  _cooldownStore: cooldownStore,
  _OTP_COOLDOWN_MS: OTP_COOLDOWN_MS,
  _OTP_TTL_MS: OTP_TTL_MS,
  _generateOTP: generateOTP,
  _hashOTP: hashOTP,
  _verifyOTPHash: verifyOTPHash,
} = authRouter;

// Build a minimal Express app for testing
const app = express();
app.use(bodyParser.json());
app.use('/api/auth/otp', authRouter);

// ==================== UNIT TESTS ====================

describe('OTP helper functions', () => {
  test('generateOTP returns a 6-digit string', () => {
    const otp = generateOTP();
    expect(typeof otp).toBe('string');
    expect(otp).toMatch(/^\d{6}$/);
  });

  test('generateOTP produces different values on subsequent calls', () => {
    const otps = new Set(Array.from({ length: 20 }, generateOTP));
    // With 900 000 possible 6-digit values, 20 calls should yield ≥18 unique results
    expect(otps.size).toBeGreaterThanOrEqual(18);
  });

  test('hashOTP returns a non-empty hash and salt', () => {
    const { hash, salt } = hashOTP('123456');
    expect(hash).toBeTruthy();
    expect(salt).toBeTruthy();
    expect(hash.length).toBe(64); // hex SHA-256
    expect(salt.length).toBe(32); // hex 16 bytes
  });

  test('verifyOTPHash returns true for correct OTP', () => {
    const otp = '654321';
    const { hash, salt } = hashOTP(otp);
    expect(verifyOTPHash(otp, hash, salt)).toBe(true);
  });

  test('verifyOTPHash returns false for incorrect OTP', () => {
    const { hash, salt } = hashOTP('123456');
    expect(verifyOTPHash('999999', hash, salt)).toBe(false);
  });
});

// ==================== INTEGRATION TESTS ====================

describe('POST /api/auth/otp/send', () => {
  beforeEach(() => {
    otpStore.clear();
    cooldownStore.clear();
  });

  it('rejects requests with no email', async () => {
    const res = await request(app).post('/api/auth/otp/send').send({}).expect(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects requests with an invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/otp/send')
      .send({ email: 'not-an-email' })
      .expect(400);
    expect(res.body.success).toBe(false);
  });

  it('accepts a valid email and returns success (dev mode – no real email sent)', async () => {
    // SMTP credentials are not set in the test environment, so the route uses
    // the development fallback (console.log) and still reports success.
    const res = await request(app)
      .post('/api/auth/otp/send')
      .send({ email: 'customer@example.com' })
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.message).toBe('string');
  });

  it('stores a hashed OTP in the store after a send', async () => {
    await request(app).post('/api/auth/otp/send').send({ email: 'store-check@example.com' });
    const entry = otpStore.get('store-check@example.com');
    expect(entry).toBeDefined();
    expect(entry.hash).toBeTruthy();
    expect(entry.salt).toBeTruthy();
    expect(entry.attempts).toBe(0);
    expect(entry.expiresAt).toBeGreaterThan(Date.now());
  });

  it('enforces per-email cooldown on rapid resend', async () => {
    await request(app).post('/api/auth/otp/send').send({ email: 'cooldown@example.com' });
    const res = await request(app)
      .post('/api/auth/otp/send')
      .send({ email: 'cooldown@example.com' })
      .expect(429);
    expect(res.body.success).toBe(false);
    expect(res.body.cooldownSeconds).toBeGreaterThan(0);
  });

  it('allows resend after the cooldown period has elapsed', async () => {
    const email = 'resend-allowed@example.com';
    // Simulate a send that happened more than OTP_COOLDOWN_MS ago
    cooldownStore.set(email, Date.now() - OTP_COOLDOWN_MS - 1000);

    const res = await request(app)
      .post('/api/auth/otp/send')
      .send({ email })
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

describe('POST /api/auth/otp/verify', () => {
  beforeEach(() => {
    otpStore.clear();
    cooldownStore.clear();
  });

  it('rejects when email or otp is missing', async () => {
    const res1 = await request(app).post('/api/auth/otp/verify').send({ email: 'x@x.com' }).expect(400);
    expect(res1.body.success).toBe(false);

    const res2 = await request(app).post('/api/auth/otp/verify').send({ otp: '123456' }).expect(400);
    expect(res2.body.success).toBe(false);
  });

  it('rejects when no OTP has been issued for the email', async () => {
    const res = await request(app)
      .post('/api/auth/otp/verify')
      .send({ email: 'nobody@example.com', otp: '123456' })
      .expect(400);
    expect(res.body.success).toBe(false);
  });

  it('returns a session token for a correct OTP', async () => {
    const email = 'valid@example.com';
    const otp = generateOTP();
    const { hash, salt } = hashOTP(otp);
    otpStore.set(email, { hash, salt, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });

    const res = await request(app)
      .post('/api/auth/otp/verify')
      .send({ email, otp })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token.length).toBeGreaterThan(0);
    expect(res.body.user.email).toBe(email);
  });

  it('invalidates the OTP after one successful use (single-use)', async () => {
    const email = 'single-use@example.com';
    const otp = generateOTP();
    const { hash, salt } = hashOTP(otp);
    otpStore.set(email, { hash, salt, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });

    await request(app).post('/api/auth/otp/verify').send({ email, otp }).expect(200);

    // Second attempt must fail
    const res2 = await request(app)
      .post('/api/auth/otp/verify')
      .send({ email, otp })
      .expect(400);
    expect(res2.body.success).toBe(false);
  });

  it('rejects an expired OTP', async () => {
    const email = 'expired@example.com';
    const otp = generateOTP();
    const { hash, salt } = hashOTP(otp);
    // Already expired
    otpStore.set(email, { hash, salt, expiresAt: Date.now() - 1, attempts: 0 });

    const res = await request(app)
      .post('/api/auth/otp/verify')
      .send({ email, otp })
      .expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/expired/i);
  });

  it('rejects an incorrect OTP and decrements allowed attempts', async () => {
    const email = 'wrong@example.com';
    const otp = generateOTP();
    const { hash, salt } = hashOTP(otp);
    otpStore.set(email, { hash, salt, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });

    const res = await request(app)
      .post('/api/auth/otp/verify')
      .send({ email, otp: '000000' })
      .expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/incorrect/i);

    // Attempts should be incremented in the store
    expect(otpStore.get(email).attempts).toBe(1);
  });

  it('locks out after max failed attempts', async () => {
    const email = 'lockout@example.com';
    const otp = generateOTP();
    const { hash, salt } = hashOTP(otp);
    // Pre-fill attempts at maximum
    otpStore.set(email, { hash, salt, expiresAt: Date.now() + OTP_TTL_MS, attempts: 5 });

    const res = await request(app)
      .post('/api/auth/otp/verify')
      .send({ email, otp })
      .expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/too many/i);
    // Store should be cleared
    expect(otpStore.has(email)).toBe(false);
  });

  it('rejects OTP codes that are not exactly 6 digits', async () => {
    const email = 'format@example.com';
    const otp = generateOTP();
    const { hash, salt } = hashOTP(otp);
    otpStore.set(email, { hash, salt, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });

    const res = await request(app)
      .post('/api/auth/otp/verify')
      .send({ email, otp: '123' })
      .expect(400);
    expect(res.body.success).toBe(false);
  });
});
