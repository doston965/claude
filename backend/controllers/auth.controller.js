'use strict';

/**
 * Auth controller — login + current-user.
 */

const bcrypt = require('bcrypt');
const UserModel = require('../models/User.model');
const { signToken } = require('../utils/jwt');
const { ApiError, asyncHandler } = require('../utils/errorHandler');
const { validateLogin } = require('../utils/validators');

/**
 * POST /api/v1/auth/login
 * Body: { username, password }
 * Returns: { token, user } on success.
 */
const login = asyncHandler(async (req, res) => {
  const { username, password } = validateLogin(req.body);

  const user = await UserModel.findByUsername(username);
  // Use a single generic message for both "no user" and "wrong password" to
  // avoid leaking which usernames exist.
  if (!user) {
    throw new ApiError(401, 'Invalid username or password');
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new ApiError(401, 'Invalid username or password');
  }

  const payload = { id: user.id, username: user.username, role: user.role };
  const token = signToken(payload);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { token, user: payload },
  });
});

/**
 * GET /api/v1/auth/me  (protected)
 * Returns the current user derived from the verified token.
 */
const me = asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.user.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  res.status(200).json({ success: true, data: user });
});

module.exports = { login, me };
