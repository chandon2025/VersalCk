const Income = require('../models/Income');
const crud = require('../services/crudService');
const { asyncHandler, ok, period } = require('../utils/helpers');

module.exports = crud(Income, 'Income', {
  searchFields: ['title', 'source'],
  filterFields: ['source', 'type'],
});

module.exports.summary = asyncHandler(async (req, res) => {
  const year = req.data.year || new Date().getUTCFullYear();
  const rows = await Income.aggregate([
    { $match: { userId: req.user._id, date: period(year) } },
    { $group: { _id: { $month: '$date' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, month: '$_id', total: 1, count: 1 } },
  ]);
  ok(res, `Monthly income summary ${year}`, rows);
});
