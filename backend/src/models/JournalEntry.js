module.exports = (sequelize, DataTypes) => {
  const JournalEntry = sequelize.define(
    'JournalEntry',
    {
      entry_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      reference: DataTypes.STRING(100),
      description: DataTypes.TEXT,
      entry_date: { type: DataTypes.DATE, allowNull: false },
      user_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Users', key: 'id' },
      },
      status: {
        type: DataTypes.ENUM('draft', 'posted', 'voided'),
        defaultValue: 'posted',
      },
    },
    { tableName: 'JournalEntries', underscored: true }
  );

  JournalEntry.associate = (models) => {
    JournalEntry.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    JournalEntry.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    JournalEntry.hasMany(models.JournalEntryItem, {
      foreignKey: 'journal_entry_id',
      as: 'items',
    });
  };

  return JournalEntry;
};
