'use strict';

/**
 * Thin wrapper around jsonwebtoken so signing/verifying is centralized and
 * configuration (secret, expiry) is read from environment variables only.
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

if (!JWT_SECRET) {
  // Fail fast: a missing secret is a security misconfiguration, not a runtime
  // condition we want to silently tolerate.
  throw new Error('JWT_SECRET is not set. Define it in your .env file.');
}

/**
 * Sign a JWT for an authenticated user.
 * @param {{ id:number, username:string, role:string }} payload
 * @returns {string} signed token
 */
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Verify and decode a JWT.
 * @param {string} token
 * @returns {object} decoded payload
 * @throws {JsonWebTokenError|TokenExpiredError} when invalid/expired
 */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { signToken, verifyToken };
