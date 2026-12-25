const { Sale, SaleItem, Product, sequelize } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const sales = await Sale.findAll({
    include: [
      { model: require('../models/Customer'), as: 'customer' },
      { model: require('../models/User'), as: 'user' },
      { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product' }] },
    ],
    order: [['sale_date', 'DESC']],
  });
  res.json({ success: true, data: sales });
});

const get = asyncHandler(async (req, res) => {
  const sale = await Sale.findByPk(req.params.id, {
    include: [
      { model: require('../models/Customer'), as: 'customer' },
      { model: require('../models/User'), as: 'user' },
      { model: SaleItem, as: 'items', include: [{ model: Product, as: 'product' }] },
    ],
  });
  if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
  res.json({ success: true, data: sale });
});

const create = asyncHandler(async (req, res) => {
  const { invoice_number, branch_id, customer_id, user_id, items, payment_method, ...meta } = req.body;

  const transaction = await sequelize.transaction();
  try {
    let total = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.product_id, { transaction, lock: true });
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      if (product.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
      const lineTotal = item.unit_price * item.quantity - (item.discount || 0);
      total += lineTotal;
      saleItems.push({ ...item, total: lineTotal });
    }

    const sale = await Sale.create(
      {
        invoice_number,
        branch_id,
        customer_id,
        user_id,
        items: saleItems.map((i) => ({ ...i })),
        total,
        payment_method,
        status: 'completed',
        sale_date: new Date(),
        ...meta,
      },
      { include: [{ model: SaleItem, as: 'items' }], transaction }
    );

    // Deduct stock
    for (const item of saleItems) {
      await Product.decrement('stock_quantity', { by: item.quantity, where: { id: item.product_id }, transaction });
    }

    await transaction.commit();

    const created = await Sale.findByPk(sale.id, {
      include: [{ model: SaleItem, as: 'items', include: [{ model: Product, as: 'product' }] }],
    });
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
});

module.exports = { list, get, create };
