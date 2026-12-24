const { ApiError, asyncHandler, ok, escapeRegex, dateRange } = require('../utils/helpers');

const SORTS = {
  newest: { date: -1, _id: -1 },
  oldest: { date: 1, _id: 1 },
  highest: { amount: -1, _id: -1 },
  lowest: { amount: 1, _id: 1 },
};

// Shared owner-scoped CRUD for expenses and incomes
module.exports = function crud(Model, name, { searchFields, filterFields }) {
  const owned = (req) => ({ _id: req.params.id, userId: req.user._id });
  const found = (doc) => {
    if (!doc) throw new ApiError(404, `${name} not found`);
    return doc;
  };

  return {
    create: asyncHandler(async (req, res) => {
      const doc = await Model.create({ ...req.data, userId: req.user._id });
      ok(res, `${name} created successfully`, doc, 201);
    }),

    list: asyncHandler(async (req, res) => {
      const q = req.data;
      const filter = { userId: req.user._id };
      if (q.search) {
        const re = new RegExp(escapeRegex(q.search), 'i');
        filter.$or = searchFields.map((f) => ({ [f]: re }));
      }
      for (const f of filterFields) if (q[f]) filter[f] = q[f];
      const range = dateRange(q.startDate, q.endDate);
      if (range) filter.date = range;
      if (q.minAmount !== undefined || q.maxAmount !== undefined) {
        filter.amount = {};
        if (q.minAmount !== undefined) filter.amount.$gte = q.minAmount;
        if (q.maxAmount !== undefined) filter.amount.$lte = q.maxAmount;
      }

      const page = q.page || 1;
      const limit = q.limit || 10;
      const [items, total] = await Promise.all([
        Model.find(filter).sort(SORTS[q.sort || 'newest']).skip((page - 1) * limit).limit(limit),
        Model.countDocuments(filter),
      ]);
      ok(res, `${name} list`, items, 200, {
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      });
    }),

    get: asyncHandler(async (req, res) => {
      ok(res, `${name} found`, found(await Model.findOne(owned(req))));
    }),

    update: asyncHandler(async (req, res) => {
      const { id, ...changes } = req.data;
      const doc = await Model.findOneAndUpdate(owned(req), changes, { returnDocument: 'after', runValidators: true });
      ok(res, `${name} updated successfully`, found(doc));
    }),

    remove: asyncHandler(async (req, res) => {
      ok(res, `${name} deleted successfully`, found(await Model.findOneAndDelete(owned(req))));
    }),
  };
};
