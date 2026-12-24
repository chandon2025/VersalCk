const Expense = require('../models/Expense');
const Income = require('../models/Income');

const match = (userId, date) => ({ $match: { userId, ...(date && { date }) } });

async function total(Model, userId, date) {
  const [row] = await Model.aggregate([match(userId, date), { $group: { _id: null, total: { $sum: '$amount' } } }]);
  return row ? row.total : 0;
}

const grouped = (Model, userId, field, date) =>
  Model.aggregate([
    match(userId, date),
    { $group: { _id: `$${field}`, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $project: { _id: 0, [field]: '$_id', total: 1, count: 1 } },
  ]);

// unit: '%Y-%m-%d' for days, '%Y-%m' for months
async function trend(userId, date, unit) {
  const run = (Model) =>
    Model.aggregate([
      match(userId, date),
      { $group: { _id: { $dateToString: { format: unit, date: '$date' } }, total: { $sum: '$amount' } } },
    ]);
  const [incomes, expenses] = await Promise.all([run(Income), run(Expense)]);
  const map = {};
  const row = (key) => (map[key] ||= { period: key, income: 0, expense: 0 });
  incomes.forEach((r) => (row(r._id).income = r.total));
  expenses.forEach((r) => (row(r._id).expense = r.total));
  return Object.values(map)
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((r) => ({ ...r, savings: r.income - r.expense }));
}

async function totals(userId, date) {
  const [income, expense] = await Promise.all([total(Income, userId, date), total(Expense, userId, date)]);
  return { income, expense, savings: income - expense };
}

function transactions(userId, date, limit) {
  const tag = (type) => [match(userId, date), { $addFields: { kind: type } }];
  return Expense.aggregate([
    ...tag('expense'),
    { $unionWith: { coll: Income.collection.name, pipeline: tag('income') } },
    { $sort: { date: -1, _id: -1 } },
    ...(limit ? [{ $limit: limit }] : []),
    { $project: { userId: 0, __v: 0 } },
  ]);
}

module.exports = { totals, grouped, trend, transactions };
