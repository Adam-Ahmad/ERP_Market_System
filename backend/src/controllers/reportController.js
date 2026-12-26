const { Sale, Product, Branch, JournalEntryItem, Account, sequelize } = require('../models');
const asyncHandler = require('express-async-handler');

/**
 * GET /api/reports/dashboard — KPI cards + chart data
 */
const dashboard = asyncHandler(async (req, res) => {
  const { branch_id } = req.query;
  const where = branch_id ? { branch_id } : {};

  const totalSales = await Sale.sum('total', { where: { ...where, status: 'completed' } }) || 0;
  const salesCount = await Sale.count({ where: { ...where, status: 'completed' } });
  const branchCount = await Branch.count({ where: branch_id ? { id: branch_id } : {} });
  const lowStock = await Product.count({
    where: { ...where, is_active: true },
    ...(sequelize.dialect.name === 'postgres'
      ? { where: { ...where, is_active: true, stock_quantity: { [sequelize.Sequelize.Op.lte]: sequelize.col('min_stock') } } }
      : {}),
  });

  // Recent sales
  const recentSales = await Sale.findAll({
    where: { ...where, status: 'completed' },
    include: [{ model: require('../models/Customer'), as: 'customer' }],
    order: [['sale_date', 'DESC']],
    limit: 10,
  });

  // Sales by day (last 7 days)
  const salesWindowStart = new Date();
  salesWindowStart.setUTCHours(0, 0, 0, 0);
  salesWindowStart.setUTCDate(salesWindowStart.getUTCDate() - 6);
  const salesByDayRows = await Sale.findAll({
    where: {
      ...where,
      status: 'completed',
      sale_date: { [sequelize.Sequelize.Op.gte]: salesWindowStart },
    },
    attributes: [
      [sequelize.fn('date', sequelize.col('sale_date')), 'date'],
      [sequelize.fn('sum', sequelize.col('total')), 'total'],
    ],
    group: [sequelize.fn('date', sequelize.col('sale_date'))],
    order: [[sequelize.fn('date', sequelize.col('sale_date')), 'ASC']],
  });
  const totalsByDate = new Map(
    salesByDayRows.map((row) => {
      const date = row.get('date');
      const key = date instanceof Date ? date.toISOString().slice(0, 10) : String(date).slice(0, 10);
      return [key, Number(row.get('total')) || 0];
    })
  );
  const salesByDay = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(salesWindowStart);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return { date: key, total: totalsByDate.get(key) || 0 };
  });

  res.json({
    success: true,
    data: {
      total_sales: Number(totalSales),
      sales_count: salesCount,
      branch_count: branchCount,
      low_stock_products: lowStock,
      recent_sales: recentSales,
      sales_by_day: salesByDay,
    },
  });
});

/**
 * GET /api/reports/sales — sales summary
 */
const sales = asyncHandler(async (req, res) => {
  const { branch_id, start_date, end_date } = req.query;
  const where = { status: 'completed' };
  if (branch_id) where.branch_id = branch_id;
  if (start_date && end_date) where.sale_date = { [sequelize.Sequelize.Op.between]: [start_date, end_date] };

  const summary = await Sale.findAll({
    where,
    attributes: [
      [sequelize.fn('sum', sequelize.col('total')), 'total_revenue'],
      [sequelize.fn('sum', sequelize.col('tax')), 'total_tax'],
      [sequelize.fn('count', sequelize.col('id')), 'orders'],
    ],
    raw: true,
  });

  res.json({ success: true, data: summary[0] });
});

/**
 * GET /api/reports/finance — profit & loss from journal entries
 */
const finance = asyncHandler(async (req, res) => {
  const { branch_id } = req.query;
  const where = branch_id ? { branch_id } : {};

  const revenue = await JournalEntryItem.sum('credit', {
    include: [{ model: Account, where: { ...where, type: 'revenue' } }],
    raw: true,
  });
  const expense = await JournalEntryItem.sum('debit', {
    include: [{ model: Account, where: { ...where, type: 'expense' } }],
    raw: true,
  });

  res.json({
    success: true,
    data: { revenue: Number(revenue || 0), expense: Number(expense || 0), profit: Number(revenue || 0) - Number(expense || 0) },
  });
});

module.exports = { dashboard, sales, finance };
