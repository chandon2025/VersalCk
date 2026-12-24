const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError, asyncHandler, ok } = require('../utils/helpers');

const sign = (user) =>
  jwt.sign({ id: user._id, v: user.tokenVersion }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.data;
  if (await User.exists({ email })) throw new ApiError(409, 'Email already registered');
  const user = await User.create({ name, email, password });
  ok(res, 'Registration successful', { user: user.toPublic(), token: sign(user) }, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.data;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  ok(res, 'Login successful', { user: user.toPublic(), token: sign(user) });
});

exports.me = (req, res) => ok(res, 'Current user', req.user.toPublic());

// Invalidates all tokens issued to this user
exports.logout = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  ok(res, 'Logged out successfully', null);
});
