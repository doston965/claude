'use strict';

/**
 * Role-based authorization middleware factory.
 *
 * Usage:
 *   router.post('/', authMiddleware, roleMiddleware('admin'), controller.create);
 *   router.put('/:id', authMiddleware, roleMiddleware('admin', 'clinician'), controller.update);
 *
 * Must run *after* authMiddleware so `req.user` is populated.
 * Returns 403 when the authenticated user's role is not allowed.
 */

const { ApiError } = require('../utils/errorHandler');

function roleMiddleware(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      // Defensive: should never happen if authMiddleware ran first.
      return next(new ApiError(401, 'Not authenticated'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'You do not have permission to perform this action')
      );
    }
    return next();
  };
}

module.exports = roleMiddleware;
