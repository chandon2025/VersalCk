const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const c = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');
const { validate, text, body } = require('../middleware/validateMiddleware');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { success: false, message: 'Too many attempts, try again later' },
});

const email = body('email').isString().bail().trim().isEmail().withMessage('valid email required').toLowerCase();
const password = body('password').isString().bail().notEmpty().withMessage('is required');
const newPassword = body('password').isString().bail()
  .isLength({ min: 8, max: 72 }).withMessage('must be 8-72 characters');

router.post('/register', limiter, validate([text('name'), email, newPassword]), c.register);
router.post('/login', limiter, validate([email, password]), c.login);
router.get('/me', auth, c.me);
router.post('/logout', auth, c.logout);

module.exports = router;
