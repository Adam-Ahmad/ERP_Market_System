const { Branch } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const branches = await Branch.findAll({ order: [['created_at', 'DESC']] });
  res.json({ success: true, data: branches });
});

const get = asyncHandler(async (req, res) => {
  const branch = await Branch.findByPk(req.params.id);
  if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
  res.json({ success: true, data: branch });
});

const create = asyncHandler(async (req, res) => {
  const branch = await Branch.create(req.body);
  res.status(201).json({ success: true, data: branch });
});

const update = asyncHandler(async (req, res) => {
  const branch = await Branch.findByPk(req.params.id);
  if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
  await branch.update(req.body);
  res.json({ success: true, data: branch });
});

const remove = asyncHandler(async (req, res) => {
  const branch = await Branch.findByPk(req.params.id);
  if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
  await branch.destroy();
  res.json({ success: true, message: 'Branch deleted' });
});

module.exports = { list, get, create, update, remove };
