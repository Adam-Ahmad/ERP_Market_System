const express = require('express');
const router = express.Router();
const { auth, rbac } = require('../middleware/auth');
const { list, get, create, update, remove } = require('../controllers/userController');
const { body } = require('express-validator');
const rbacMiddleware = require('../middleware/rbac');

router.get('/', auth, rbacMiddleware('view'), list);
router.get('/:id', auth, rbacMiddleware('view'), get);
router.post(
  '/',
  auth,
  rbacMiddleware('manage'),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('first_name').notEmpty(),
  body('last_name').notEmpty(),
  create
);
router.put(
  '/:id',
  auth,
  rbacMiddleware('manage'),
  body('email').optional().isEmail(),
  update
);
router.delete('/:id', auth, rbacMiddleware('manage'), remove);

module.exports = router;
