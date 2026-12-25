const { Permission } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const permissions = await Permission.findAll({ order: [['resource', 'ASC'], ['action', 'ASC']] });
  res.json({ success: true, data: permissions });
});

module.exports = { list };
