'use strict';

/**
 * TYBT — CareTrack Clinic MRMS — API entry point.
 *
 * Boot order matters: dotenv must load before any module that reads env vars
 * at import time (e.g. utils/jwt.js validates JWT_SECRET on require).
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const { assertConnection } = require('./config/database');
const { notFoundHandler, errorHandler } = require('./utils/errorHandler');

const buildAuthRoutes = require('./routes/auth.routes');
const doctorRoutes = require('./routes/doctor.routes');
const patientRoutes = require('./routes/patient.routes');
const illnessRoutes = require('./routes/illness.routes');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const API_PREFIX = '/api/v1';

// --- Core middleware --------------------------------------------------
// CORS: allow only the configured frontend origin.
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

// Trust the first proxy hop so express-rate-limit reads the real client IP
// when running behind a reverse proxy in production.
app.set('trust proxy', 1);

// --- Rate limiter for login: max 5 attempts / minute / IP ------------
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in a minute.',
  },
});

// --- Health check -----------------------------------------------------
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok', service: 'tybt-api' });
});

// --- Routes -----------------------------------------------------------
app.use(`${API_PREFIX}/auth`, buildAuthRoutes(loginLimiter));
app.use(`${API_PREFIX}/doctors`, doctorRoutes);
app.use(`${API_PREFIX}/patients`, patientRoutes);
app.use(`${API_PREFIX}/illnesses`, illnessRoutes);

// --- 404 + error handling (must be last) ------------------------------
app.use(notFoundHandler);
app.use(errorHandler);

// --- Startup ----------------------------------------------------------
async function start() {
  try {
    await assertConnection();
    console.log('[DB] Connected to MySQL');
    app.listen(PORT, () => {
      console.log(`[API] TYBT server listening on http://localhost:${PORT}${API_PREFIX}`);
      console.log(`[API] CORS origin allowed: ${CLIENT_ORIGIN}`);
    });
  } catch (err) {
    console.error('[FATAL] Could not connect to the database:', err.message);
    process.exit(1);
  }
}

// Only start the server when run directly (allows importing `app` in tests).
if (require.main === module) {
  start();
}

module.exports = app;
