const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const { list, get, create, update, remove } = require('../controllers/invoiceController');
const { body } = require('express-validator');

router.get('/', auth, rbac('view'), list);
router.get('/:id', auth, rbac('view'), get);
router.post('/', auth, rbac('manage'), body('invoice_number').notEmpty(), create);
router.put('/:id', auth, rbac('manage'), update);
router.delete('/:id', auth, rbac('manage'), remove);

module.exports = router;
