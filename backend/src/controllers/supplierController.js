const { Supplier } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const suppliers = await Supplier.findAll({
    include: [{ model: require('../models/Branch'), as: 'branch' }],
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: suppliers });
});

const get = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findByPk(req.params.id);
  if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
  res.json({ success: true, data: supplier });
});

const create = asyncHandler(async (req, res) => {
  const supplier = await Supplier.create(req.body);
  res.status(201).json({ success: true, data: supplier });
});

const update = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findByPk(req.params.id);
  if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
  await supplier.update(req.body);
  res.json({ success: true, data: supplier });
});

const remove = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findByPk(req.params.id);
  if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
  await supplier.destroy();
  res.json({ success: true, message: 'Supplier deleted' });
});

module.exports = { list, get, create, update, remove };
