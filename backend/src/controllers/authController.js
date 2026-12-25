const jwt = require('jsonwebtoken');
const { User } = require('../models');
const asyncHandler = require('express-async-handler');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    where: { email },
    include: [
      { model: require('../models/Role'), as: 'role' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
  });

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  if (!user.is_active) {
    return res.status(403).json({ success: false, message: 'Account is deactivated' });
  }

  await user.update({ last_login_at: new Date() });

  res.json({
    success: true,
    token: generateToken(user.id),
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      phone: user.phone,
      role: user.role,
      branch: user.branch,
      is_active: user.is_active,
    },
  });
});

/**
 * GET /api/auth/me
 */
const me = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ['password'] },
    include: [
      { model: require('../models/Role'), as: 'role' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
  });
  res.json({ success: true, user });
});

/**
 * POST /api/auth/register  (Super Admin only)
 */
const register = asyncHandler(async (req, res) => {
  const { email, password, first_name, last_name, phone, role_id, branch_id } = req.body;

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  const user = await User.create({
    email,
    password,
    first_name,
    last_name,
    phone,
    role_id,
    branch_id,
    is_active: true,
  });

  const created = await User.findByPk(user.id, {
    attributes: { exclude: ['password'] },
    include: [
      { model: require('../models/Role'), as: 'role' },
      { model: require('../models/Branch'), as: 'branch' },
    ],
  });

  res.status(201).json({ success: true, user: created });
});

module.exports = { login, me, register };
