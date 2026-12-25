const { Product } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const products = await Product.findAll({
    include: [
      { model: require('../models/Category'), as: 'category' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: products });
});

const get = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id, {
    include: [
      { model: require('../models/Category'), as: 'category' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
  });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
});

const create = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, data: product });
});

const update = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  await product.update(req.body);
  res.json({ success: true, data: product });
});

const remove = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  await product.destroy();
  res.json({ success: true, message: 'Product deleted' });
});

module.exports = { list, get, create, update, remove };
