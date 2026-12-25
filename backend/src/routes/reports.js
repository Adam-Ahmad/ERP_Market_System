const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const { dashboard, sales, finance } = require('../controllers/reportController');

router.get('/dashboard', auth, rbac('view'), dashboard);
router.get('/sales', auth, rbac('view'), sales);
router.get('/finance', auth, rbac('view'), finance);

module.exports = router;
