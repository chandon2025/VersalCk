const { validationResult, matchedData, body, query, param } = require('express-validator');

// Reject MongoDB operator keys such as $ne or a.b
function hasOperator(value) {
  if (!value || typeof value !== 'object') return false;
  return Object.entries(value).some(([k, v]) => k.startsWith('$') || k.includes('.') || hasOperator(v));
}

function blockOperators(req, res, next) {
  if (hasOperator(req.body) || hasOperator(req.query)) {
    return res.status(400).json({ success: false, message: 'Invalid characters in input' });
  }
  next();
}

// Runs the rules, then puts only the validated fields in req.data
const validate = (rules) => [
  ...rules,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const [first] = errors.array();
      return res.status(400).json({
        success: false,
        message: `${first.path}: ${first.msg}`,
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }
    req.data = matchedData(req, { includeOptionals: false });
    next();
  },
];

const need = (chain, partial) => (partial ? chain.optional() : chain.exists().withMessage('is required').bail());

const text = (name, partial, max = 100) =>
  need(body(name), partial)
    .custom((v) => typeof v === 'string').withMessage('must be text').bail()
    .trim().isLength({ min: 1, max }).withMessage(`must be 1-${max} characters`);

const optionalText = (name) =>
  body(name).optional()
    .custom((v) => typeof v === 'string' && v.length <= 500).withMessage('must be text up to 500 characters');

const amount = (partial) =>
  need(body('amount'), partial)
    .custom((v) => typeof v === 'number' && Number.isFinite(v) && v > 0).withMessage('must be a number above 0');

const date = () => body('date').optional().isISO8601({ strict: true }).withMessage('use YYYY-MM-DD');

const idRule = [param('id').isMongoId().withMessage('invalid id')];

const listRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query(['startDate', 'endDate']).optional().isISO8601({ strict: true }).withMessage('use YYYY-MM-DD'),
  query(['minAmount', 'maxAmount']).optional().isFloat({ min: 0 }).toFloat(),
  query(['search', 'category', 'source']).optional().isString().isLength({ max: 100 }),
  query('type').optional().isIn(['daily', 'monthly']),
  query('sort').optional().isIn(['newest', 'oldest', 'highest', 'lowest']),
];

const periodRules = [
  query('month').optional().isInt({ min: 1, max: 12 }).toInt(),
  query('year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
  query(['startDate', 'endDate']).optional().isISO8601({ strict: true }).withMessage('use YYYY-MM-DD'),
];

module.exports = {
  blockOperators, validate, need, text, optionalText, amount, date, idRule, listRules, periodRules, body,
};
