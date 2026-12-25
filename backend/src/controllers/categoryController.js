const { Category } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const categories = await Category.findAll({
    include: [{ model: require('../models/Branch'), as: 'branch' }],
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: categories });
});

const get = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
  res.json({ success: true, data: category });
});

const create = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
});

const update = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
  await category.update(req.body);
  res.json({ success: true, data: category });
});

const remove = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
  await category.destroy();
  res.json({ success: true, message: 'Category deleted' });
});

module.exports = { list, get, create, update, remove };
