const { Setting } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const { branch_id } = req.query;
  const where = branch_id ? { branch_id } : {};
  const settings = await Setting.findAll({ where, order: [['key', 'ASC']] });
  res.json({ success: true, data: settings });
});

const get = asyncHandler(async (req, res) => {
  const setting = await Setting.findByPk(req.params.id);
  if (!setting) return res.status(404).json({ success: false, message: 'Setting not found' });
  res.json({ success: true, data: setting });
});

const create = asyncHandler(async (req, res) => {
  const setting = await Setting.create(req.body);
  res.status(201).json({ success: true, data: setting });
});

const update = asyncHandler(async (req, res) => {
  const setting = await Setting.findByPk(req.params.id);
  if (!setting) return res.status(404).json({ success: false, message: 'Setting not found' });
  await setting.update(req.body);
  res.json({ success: true, data: setting });
});

const remove = asyncHandler(async (req, res) => {
  const setting = await Setting.findByPk(req.params.id);
  if (!setting) return res.status(404).json({ success: false, message: 'Setting not found' });
  await setting.destroy();
  res.json({ success: true, message: 'Setting deleted' });
});

module.exports = { list, get, create, update, remove };
