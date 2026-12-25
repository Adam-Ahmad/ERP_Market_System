const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const { list } = require('../controllers/sale-itemsController');

router.get('/', auth, rbac('view'), list);

module.exports = router;
