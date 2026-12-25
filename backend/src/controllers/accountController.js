const { Account } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const accounts = await Account.findAll({
    include: [{ model: require('../models/Branch'), as: 'branch' }, { model: Account, as: 'parent' }],
    order: [['type', 'ASC'], ['code', 'ASC']],
  });
  res.json({ success: true, data: accounts });
});

const get = asyncHandler(async (req, res) => {
  const account = await Account.findByPk(req.params.id);
  if (!account) return res.status(404).json({ success: false, message: 'Account not found' });
  res.json({ success: true, data: account });
});

const create = asyncHandler(async (req, res) => {
  const account = await Account.create(req.body);
  res.status(201).json({ success: true, data: account });
});

const update = asyncHandler(async (req, res) => {
  const account = await Account.findByPk(req.params.id);
  if (!account) return res.status(404).json({ success: false, message: 'Account not found' });
  await account.update(req.body);
  res.json({ success: true, data: account });
});

const remove = asyncHandler(async (req, res) => {
  const account = await Account.findByPk(req.params.id);
  if (!account) return res.status(404).json({ success: false, message: 'Account not found' });
  await account.destroy();
  res.json({ success: true, message: 'Account deleted' });
});

module.exports = { list, get, create, update, remove };
