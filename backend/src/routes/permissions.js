const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const { list } = require('../controllers/permissionController');

router.get('/', auth, rbac('view'), list);

module.exports = router;
