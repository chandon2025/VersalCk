const Expense = require('../models/Expense');
const Income = require('../models/Income');
const stats = require('../services/statsService');
const { asyncHandler, ok, period, dateRange } = require('../utils/helpers');

exports.dashboard = asyncHandler(async (req, res) => {
  const id = req.user._id;
  const now = new Date();
  const thisMonth = period(now.getUTCFullYear(), now.getUTCMonth() + 1);
  const [all, month, recent, categories, chart] = await Promise.all([
    stats.totals(id),
    stats.totals(id, thisMonth),
    stats.transactions(id, null, 10),
    stats.grouped(Expense, id, 'category'),
    stats.trend(id, period(now.getUTCFullYear()), '%Y-%m'),
  ]);
  ok(res, 'Dashboard summary', {
    totalIncome: all.income,
    totalExpenses: all.expense,
    currentBalance: all.savings,
    monthlyIncome: month.income,
    monthlyExpenses: month.expense,
    monthlySavings: month.savings,
    recentTransactions: recent,
    categorySummary: categories,
    incomeVsExpense: chart,
  });
});

// Explicit startDate/endDate override the month or year
const rangeOr = (q, fallback) => dateRange(q.startDate, q.endDate) || fallback;

async function summary(userId, date, unit) {
  const [totals, categories, sources, trends] = await Promise.all([
    stats.totals(userId, date),
    stats.grouped(Expense, userId, 'category', date),
    stats.grouped(Income, userId, 'source', date),
    stats.trend(userId, date, unit),
  ]);
  return { totals, categories, sources, trends };
}

exports.monthly = asyncHandler(async (req, res) => {
  const now = new Date();
  const year = req.data.year || now.getUTCFullYear();
  const month = req.data.month || now.getUTCMonth() + 1;
  const date = rangeOr(req.data, period(year, month));
  ok(res, 'Monthly report', await summary(req.user._id, date, '%Y-%m-%d'));
});

exports.yearly = asyncHandler(async (req, res) => {
  const year = req.data.year || new Date().getUTCFullYear();
  const date = rangeOr(req.data, period(year));
  ok(res, 'Yearly report', await summary(req.user._id, date, '%Y-%m'));
});

const optionalPeriod = (q) => rangeOr(q, q.year ? period(q.year, q.month) : null);

exports.categories = asyncHandler(async (req, res) => {
  ok(res, 'Category report', await stats.grouped(Expense, req.user._id, 'category', optionalPeriod(req.data)));
});

exports.transactions = asyncHandler(async (req, res) => {
  ok(res, 'Transaction report', await stats.transactions(req.user._id, optionalPeriod(req.data)));
});
