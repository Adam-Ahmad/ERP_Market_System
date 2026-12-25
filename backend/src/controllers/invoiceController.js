const { Invoice } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const invoices = await Invoice.findAll({
    include: [
      { model: require('../models/Customer'), as: 'customer' },
      { model: require('../models/Sale'), as: 'sale' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: invoices });
});

const get = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findByPk(req.params.id);
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
  res.json({ success: true, data: invoice });
});

const create = asyncHandler(async (req, res) => {
  const invoice = await Invoice.create(req.body);
  res.status(201).json({ success: true, data: invoice });
});

const update = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findByPk(req.params.id);
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
  await invoice.update(req.body);
  res.json({ success: true, data: invoice });
});

const remove = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findByPk(req.params.id);
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
  await invoice.destroy();
  res.json({ success: true, message: 'Invoice deleted' });
});

module.exports = { list, get, create, update, remove };
