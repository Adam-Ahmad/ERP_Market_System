const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const { list, get, create } = require('../controllers/journalEntryController');
const { body } = require('express-validator');

router.get('/', auth, rbac('view'), list);
router.get('/:id', auth, rbac('view'), get);
router.post(
  '/',
  auth,
  rbac('manage'),
  body('entry_number').notEmpty(),
  body('branch_id').isNumeric(),
  body('items').isArray({ min: 1 }),
  create
);

module.exports = router;
