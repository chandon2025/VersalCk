const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
const { asyncHandler, ok } = require('../utils/helpers');

exports.getProfile = (req, res) => ok(res, 'Profile', req.user.toPublic());

exports.updateProfile = asyncHandler(async (req, res) => {
  Object.assign(req.user, req.data);
  await req.user.save();
  ok(res, 'Profile updated', req.user.toPublic());
});

exports.deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await Promise.all([Expense, Income, Budget].map((M) => M.deleteMany({ userId })));
  await User.deleteOne({ _id: userId });
  ok(res, 'Account deleted', null);
});
