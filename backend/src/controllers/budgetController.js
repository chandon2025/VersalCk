const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const { ApiError, asyncHandler, ok, period } = require('../utils/helpers');

async function withUsage(budget) {
  const match = { userId: budget.userId, date: period(budget.year, budget.month) };
  if (budget.category !== 'All') match.category = budget.category;
  const [row] = await Expense.aggregate([{ $match: match }, { $group: { _id: null, used: { $sum: '$amount' } } }]);
  const used = row ? row.used : 0;
  let warning = null;
  if (used > budget.amount) warning = 'Budget exceeded';
  else if (used >= budget.amount * 0.8) warning = 'More than 80% of budget used';
  return { ...budget.toObject(), used, remaining: budget.amount - used, warning };
}

const owned = (req) => ({ _id: req.params.id, userId: req.user._id });
const found = (doc) => {
  if (!doc) throw new ApiError(404, 'Budget not found');
  return doc;
};

exports.create = asyncHandler(async (req, res) => {
  const budget = await Budget.create({ ...req.data, userId: req.user._id });
  ok(res, 'Budget created successfully', await withUsage(budget), 201);
});

exports.list = asyncHandler(async (req, res) => {
  const { month, year } = req.data;
  const filter = { userId: req.user._id, ...(month && { month }), ...(year && { year }) };
  const budgets = await Budget.find(filter).sort({ year: -1, month: -1, category: 1 });
  ok(res, 'Budget list', await Promise.all(budgets.map(withUsage)));
});

exports.get = asyncHandler(async (req, res) => {
  ok(res, 'Budget found', await withUsage(found(await Budget.findOne(owned(req)))));
});

exports.update = asyncHandler(async (req, res) => {
  const { id, ...changes } = req.data;
  const budget = found(
    await Budget.findOneAndUpdate(owned(req), changes, { returnDocument: 'after', runValidators: true })
  );
  ok(res, 'Budget updated successfully', await withUsage(budget));
});

exports.remove = asyncHandler(async (req, res) => {
  ok(res, 'Budget deleted successfully', found(await Budget.findOneAndDelete(owned(req))));
});
