module.exports = (sequelize, DataTypes) => {
  const JournalEntryItem = sequelize.define(
    'JournalEntryItem',
    {
      journal_entry_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'JournalEntries', key: 'id' },
      },
      account_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Accounts', key: 'id' },
      },
      debit: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      credit: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      description: DataTypes.STRING(200),
    },
    { tableName: 'JournalEntryItems', underscored: true }
  );

  JournalEntryItem.associate = (models) => {
    JournalEntryItem.belongsTo(models.JournalEntry, {
      foreignKey: 'journal_entry_id',
      as: 'journal_entry',
    });
    JournalEntryItem.belongsTo(models.Account, { foreignKey: 'account_id', as: 'account' });
  };

  return JournalEntryItem;
};
