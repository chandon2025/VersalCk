const router = require('express').Router();
const c = require('../controllers/reportController');
const auth = require('../middleware/authMiddleware');
const { validate, periodRules } = require('../middleware/validateMiddleware');

router.get('/dashboard/summary', auth, c.dashboard);
for (const name of ['monthly', 'yearly', 'categories', 'transactions']) {
  router.get(`/reports/${name}`, auth, validate(periodRules), c[name]);
}

module.exports = router;
