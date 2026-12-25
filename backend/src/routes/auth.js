const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { login, me, register } = require('../controllers/authController');
const { rbac } = require('../middleware/rbac');
const { body } = require('express-validator');

router.post(
  '/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  login
);
router.get('/me', auth, me);
router.post(
  '/register',
  auth,
  rbac('manage'),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('first_name').notEmpty(),
  body('last_name').notEmpty(),
  register
);

module.exports = router;
