const { JournalEntry, JournalEntryItem, sequelize } = require('../models');
const asyncHandler = require('express-async-handler');

const list = asyncHandler(async (req, res) => {
  const entries = await JournalEntry.findAll({
    include: [
      { model: require('../models/User'), as: 'user' },
      { model: require('../models/Branch'), as: 'branch' },
      { model: JournalEntryItem, as: 'items', include: [{ model: require('../models/Account'), as: 'account' }] },
    ],
    order: [['entry_date', 'DESC']],
  });
  res.json({ success: true, data: entries });
});

const get = asyncHandler(async (req, res) => {
  const entry = await JournalEntry.findByPk(req.params.id, {
    include: [
      { model: require('../models/User'), as: 'user' },
      { model: require('../models/Branch'), as: 'branch' },
      { model: JournalEntryItem, as: 'items', include: [{ model: require('../models/Account'), as: 'account' }] },
    ],
  });
  if (!entry) return res.status(404).json({ success: false, message: 'Journal entry not found' });
  res.json({ success: true, data: entry });
});

const create = asyncHandler(async (req, res) => {
  const { entry_number, branch_id, reference, description, entry_date, user_id, items } = req.body;

  const transaction = await sequelize.transaction();
  try {
    const entry = await JournalEntry.create(
      { entry_number, branch_id, reference, description, entry_date, user_id, status: 'posted' },
      { transaction }
    );

    for (const item of items) {
      await JournalEntryItem.create({ journal_entry_id: entry.id, ...item }, { transaction });
    }

    await transaction.commit();

    const created = await JournalEntry.findByPk(entry.id, {
      include: [
        { model: require('../models/User'), as: 'user' },
        { model: JournalEntryItem, as: 'items', include: [{ model: require('../models/Account'), as: 'account' }] },
      ],
    });
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
});

module.exports = { list, get, create };
