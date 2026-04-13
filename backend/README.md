# KalaKruti Backend API

> Backend API for KalaKruti Anand e-commerce platform

## 🚀 Quick Start

```bash
cd backend
npm install
cp ../.env.example .env   # fill in your values
npm run dev               # starts on port 3001
```

## 🔐 Customer Authentication (Email + OTP)

Customer login is **passwordless**. The user enters their email address and receives
a one-time 6-digit code via email (valid for 10 minutes, single-use).

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/auth/otp/send` | Send OTP to the given email |
| `POST` | `/api/auth/otp/verify` | Verify OTP and receive a session token |

#### `POST /api/auth/otp/send`

Request body:

```json
{ "email": "customer@example.com" }
```

Success response (`200`):

```json
{ "success": true, "message": "Verification code sent to your email." }
```

Cooldown response (`429`) – one resend per minute per email:

```json
{ "success": false, "error": "Please wait 42 second(s) before requesting another code.", "cooldownSeconds": 42 }
```

#### `POST /api/auth/otp/verify`

Request body:

```json
{ "email": "customer@example.com", "otp": "847392" }
```

Success response (`200`):

```json
{
  "success": true,
  "message": "Login successful.",
  "token": "<session-token>",
  "user": { "email": "customer@example.com" }
}
```

### Security notes

* OTPs are hashed (SHA-256 + random salt) before being stored – plain codes are never
  persisted.
* Codes expire after **10 minutes**.
* After **5 wrong guesses** the code is invalidated.
* Per-email **1-minute cooldown** between sends.
* Per-IP rate limits: 20 sends / 30 verifies per 15-minute window.

### Local development (no SMTP)

When `SMTP_USER` / `SMTP_PASS` are absent the server falls back to printing the OTP
in the server console:

```
📧 [DEV] OTP for customer@example.com: 847392
```

No email is sent, so you can test the full flow without an SMTP account.

### Required environment variables

Copy `.env.example` to `.env` and fill in your values:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password   # Gmail App Password recommended
EMAIL_FROM_NAME=KalaKruti Anand
```

## 📋 All API Endpoints

- `/api/auth/otp/*` – Customer OTP authentication
- `/api/products` – Product CRUD operations
- `/api/categories` – Category management
- `/api/orders` – Order management
- `/api/inventory` – Stock management
- `/api/appointments` – Appointment booking
- `/api/chat` – Customer chat
- `/api/newsletter` – Newsletter subscribers
- `/api/analytics` – Dashboard analytics
- `/api/currency` – Currency conversion
- `/api/returns` – Returns management
- `/api/privacy` – Privacy / GDPR endpoints

## 🧪 Tests

```bash
npm test                          # run all tests
npx jest tests/auth.test.js       # run OTP auth tests only
npx jest tests/orders.test.js     # run orders tests only
```

## 📝 Notes

Currently, OTP records and order data are held in memory. For production, replace the
in-memory maps in `routes/auth.js` with a Redis or database-backed store.

