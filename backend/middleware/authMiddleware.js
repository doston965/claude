'use strict';

/**
 * Authentication middleware.
 *
 * Reads the `Authorization: Bearer <token>` header, verifies the JWT, and
 * attaches the decoded user to `req.user`. Any failure results in 401.
 *
 * This is the *source of truth* for "is this request authenticated?" — the
 * frontend only hides UI for UX, it never enforces security.
 */

const { verifyToken } = require('../utils/jwt');
const { ApiError } = require('../utils/errorHandler');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Authentication token missing or malformed'));
  }

  try {
    const decoded = verifyToken(token);
    // Only expose the fields the app needs downstream.
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
    };
    return next();
  } catch (err) {
    // jwt errors (expired/invalid) are normalized to 401 by the error handler.
    return next(err);
  }
}

module.exports = authMiddleware;
