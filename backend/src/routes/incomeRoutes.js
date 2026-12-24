const router = require('express').Router();
const c = require('../controllers/incomeController');
const auth = require('../middleware/authMiddleware');
const v = require('../middleware/validateMiddleware');

const rules = (partial) => [
  v.text('title', partial),
  v.amount(partial),
  v.text('source', partial),
  v.optionalText('description'),
  v.body('type').optional().isIn(['daily', 'monthly']).withMessage('must be daily or monthly'),
  v.date(),
];

router.use(auth);
router.route('/')
  .post(v.validate(rules(false)), c.create)
  .get(v.validate(v.listRules), c.list);
router.get('/summary', v.validate(v.periodRules), c.summary);
router.route('/:id')
  .get(v.validate(v.idRule), c.get)
  .put(v.validate([...v.idRule, ...rules(true)]), c.update)
  .delete(v.validate(v.idRule), c.remove);

module.exports = router;
