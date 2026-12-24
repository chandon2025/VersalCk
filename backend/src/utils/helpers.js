class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const ok = (res, message, data, status = 200, extra = {}) =>
  res.status(status).json({ success: true, message, data, ...extra });

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Date range filter. A date-only endDate includes that whole day.
function dateRange(startDate, endDate) {
  if (!startDate && !endDate) return null;
  const range = {};
  if (startDate) range.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    if (endDate.length === 10) end.setUTCHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return range;
}

// month is 1-12; omit it for a whole year (UTC)
function period(year, month) {
  return {
    $gte: new Date(Date.UTC(year, month ? month - 1 : 0, 1)),
    $lt: new Date(Date.UTC(month ? year : year + 1, month || 0, 1)),
  };
}

module.exports = { ApiError, asyncHandler, ok, escapeRegex, dateRange, period };
