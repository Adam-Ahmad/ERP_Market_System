const { Role } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const roles = await Role.findAll({
    include: [{ model: require('../models/Branch'), as: 'branch' }],
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: roles });
});

const get = asyncHandler(async (req, res) => {
  const role = await Role.findByPk(req.params.id, {
    include: [
      { model: require('../models/Branch'), as: 'branch' },
      { model: require('../models/Permission'), as: 'permissions' },
    ],
  });
  if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
  res.json({ success: true, data: role });
});

const create = asyncHandler(async (req, res) => {
  const { name, description, branch_id, is_system } = req.body;
  const role = await Role.create({ name, description, branch_id, is_system });
  res.status(201).json({ success: true, data: role });
});

const update = asyncHandler(async (req, res) => {
  const role = await Role.findByPk(req.params.id);
  if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
  await role.update(req.body);
  res.json({ success: true, data: role });
});

const remove = asyncHandler(async (req, res) => {
  const role = await Role.findByPk(req.params.id);
  if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
  await role.destroy();
  res.json({ success: true, message: 'Role deleted' });
});

module.exports = { list, get, create, update, remove };
