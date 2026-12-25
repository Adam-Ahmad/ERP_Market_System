const { Customer } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const customers = await Customer.findAll({
    include: [{ model: require('../models/Branch'), as: 'branch' }],
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: customers });
});

const get = asyncHandler(async (req, res) => {
  const customer = await Customer.findByPk(req.params.id);
  if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
  res.json({ success: true, data: customer });
});

const create = asyncHandler(async (req, res) => {
  const customer = await Customer.create(req.body);
  res.status(201).json({ success: true, data: customer });
});

const update = asyncHandler(async (req, res) => {
  const customer = await Customer.findByPk(req.params.id);
  if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
  await customer.update(req.body);
  res.json({ success: true, data: customer });
});

const remove = asyncHandler(async (req, res) => {
  const customer = await Customer.findByPk(req.params.id);
  if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
  await customer.destroy();
  res.json({ success: true, message: 'Customer deleted' });
});

module.exports = { list, get, create, update, remove };
