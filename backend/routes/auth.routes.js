'use strict';

/**
 * Auth routes:
 *   POST /auth/login   (public, rate-limited)
 *   GET  /auth/me      (protected)
 *
 * The login rate limiter is injected from server.js so the limiter instance is
 * created once and shared.
 */

const express = require('express');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/authMiddleware');

module.exports = function authRoutes(loginLimiter) {
  const router = express.Router();

  router.post('/login', loginLimiter, authController.login);
  router.get('/me', authMiddleware, authController.me);

  return router;
};
