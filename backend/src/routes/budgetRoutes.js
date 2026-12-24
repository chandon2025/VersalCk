const router = require('express').Router();
const c = require('../controllers/budgetController');
const auth = require('../middleware/authMiddleware');
const v = require('../middleware/validateMiddleware');

const int = (name, min, max, partial) =>
  v.need(v.body(name), partial).isInt({ min, max }).withMessage(`must be ${min}-${max}`).toInt();

const rules = (partial) => [
  v.amount(partial),
  int('month', 1, 12, partial),
  int('year', 2000, 2100, partial),
  v.text('category', true),
];

router.use(auth);
router.route('/')
  .post(v.validate(rules(false)), c.create)
  .get(v.validate(v.periodRules), c.list);
router.route('/:id')
  .get(v.validate(v.idRule), c.get)
  .put(v.validate([...v.idRule, ...rules(true)]), c.update)
  .delete(v.validate(v.idRule), c.remove);

module.exports = router;
