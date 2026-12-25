const { User } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const users = await User.findAll({
    attributes: { exclude: ['password'] },
    include: [
      { model: require('../models/Role'), as: 'role' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: users });
});

const get = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ['password'] },
    include: [
      { model: require('../models/Role'), as: 'role' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
  });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: user });
});

const create = asyncHandler(async (req, res) => {
  const { email, password, first_name, last_name, phone, role_id, branch_id } = req.body;
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }
  const user = await User.create({ email, password, first_name, last_name, phone, role_id, branch_id });
  const created = await User.findByPk(user.id, {
    attributes: { exclude: ['password'] },
    include: [
      { model: require('../models/Role'), as: 'role' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
  });
  res.status(201).json({ success: true, data: created });
});

const update = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  const { email, first_name, last_name, phone, role_id, branch_id, is_active, password } = req.body;
  const updateData = { email, first_name, last_name, phone, role_id, branch_id, is_active };
  if (password) updateData.password = password;
  await user.update(updateData);
  const updated = await User.findByPk(user.id, {
    attributes: { exclude: ['password'] },
    include: [
      { model: require('../models/Role'), as: 'role' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
  });
  res.json({ success: true, data: updated });
});

const remove = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  await user.destroy();
  res.json({ success: true, message: 'User deleted' });
});

module.exports = { list, get, create, update, remove };
