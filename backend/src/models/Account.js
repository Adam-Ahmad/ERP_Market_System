module.exports = (sequelize, DataTypes) => {
  const Account = sequelize.define(
    'Account',
    {
      code: { type: DataTypes.STRING(20), allowNull: false },
      name: { type: DataTypes.STRING(150), allowNull: false },
      type: {
        type: DataTypes.ENUM('asset', 'liability', 'equity', 'revenue', 'expense'),
        allowNull: false,
      },
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      parent_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Accounts', key: 'id' },
      },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { tableName: 'Accounts', underscored: true }
  );

  Account.associate = (models) => {
    Account.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    Account.belongsTo(models.Account, { foreignKey: 'parent_id', as: 'parent' });
    Account.hasMany(models.Account, { foreignKey: 'parent_id', as: 'children' });
    Account.hasMany(models.JournalEntryItem, { foreignKey: 'account_id', as: 'journal_entry_items' });
  };

  return Account;
};
