const { SaleItem, Product } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const { sale_id } = req.query;
  const where = sale_id ? { sale_id } : {};
  const items = await SaleItem.findAll({
    where,
    include: [{ model: Product, as: 'product' }],
    order: [['created_at', 'ASC']],
  });
  res.json({ success: true, data: items });
});

module.exports = { list };
