const router = require('express').Router();
const c = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');
const { validate, text } = require('../middleware/validateMiddleware');

router.use(auth);
router.route('/profile')
  .get(c.getProfile)
  .put(validate([text('name', true)]), c.updateProfile)
  .delete(c.deleteAccount);

module.exports = router;
