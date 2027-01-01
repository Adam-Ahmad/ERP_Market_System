const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { list, get, create, update, remove } = require('../controllers/userController');
const { body } = require('express-validator');
const rbac = require('../middleware/rbac');

router.get('/', auth, rbac('view'), list);
router.get('/:id', auth, rbac('view'), get);
router.post(
  '/',
  auth,
  rbac('manage'),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('first_name').notEmpty(),
  body('last_name').notEmpty(),
  create
);
router.put(
  '/:id',
  auth,
  rbac('manage'),
  body('email').optional().isEmail(),
  update
);
router.delete('/:id', auth, rbac('manage'), remove);

module.exports = router;
