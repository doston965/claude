'use strict';

/**
 * Centralized error utilities.
 *
 * - `ApiError`           : typed error carrying an HTTP status code.
 * - `asyncHandler`       : wraps async route handlers so thrown errors are
 *                          forwarded to Express' error pipeline (no repeated
 *                          try/catch in every controller for unexpected errors).
 * - `notFoundHandler`    : 404 for unmatched routes.
 * - `errorHandler`       : final error middleware — converts errors into a
 *                          consistent JSON shape and maps common DB errors.
 */

class ApiError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   */
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

// Convenience factories for the status codes used across the API.
ApiError.badRequest = (msg = 'Bad request') => new ApiError(400, msg);
ApiError.unauthorized = (msg = 'Unauthorized') => new ApiError(401, msg);
ApiError.forbidden = (msg = 'Forbidden') => new ApiError(403, msg);
ApiError.notFound = (msg = 'Not found') => new ApiError(404, msg);
ApiError.conflict = (msg = 'Conflict') => new ApiError(409, msg);

/**
 * Wrap an async Express handler so rejected promises reach `next(err)`.
 * @param {Function} fn
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/** 404 for any route that did not match. */
function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Final Express error handler. Must keep the 4-arg signature so Express
 * recognizes it as an error handler.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Map common MySQL errors to friendly HTTP responses.
  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'A record with that unique value already exists';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
    statusCode = 400;
    message = 'Referenced record does not exist (foreign key constraint)';
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
    statusCode = 409;
    message = 'Cannot delete: record is referenced by other records';
  }

  // Invalid/expired JWTs surface as 401 regardless of where they were thrown.
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  }

  if (statusCode >= 500) {
    // Log full stack for server-side diagnosis; never leak it to the client.
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { ApiError, asyncHandler, notFoundHandler, errorHandler };
