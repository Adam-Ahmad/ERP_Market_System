module.exports = (sequelize, DataTypes) => {
  const Branch = sequelize.define(
    'Branch',
    {
      name: { type: DataTypes.STRING(100), allowNull: false },
      code: { type: DataTypes.STRING(20), allowNull: false, unique: true },
      address: DataTypes.TEXT,
      city: DataTypes.STRING(100),
      country: DataTypes.STRING(100),
      phone: DataTypes.STRING(30),
      email: DataTypes.STRING(100),
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { tableName: 'Branches', underscored: true }
  );

  Branch.associate = (models) => {
    Branch.hasMany(models.User, { foreignKey: 'branch_id', as: 'users' });
    Branch.hasMany(models.Role, { foreignKey: 'branch_id', as: 'roles' });
    Branch.hasMany(models.Category, { foreignKey: 'branch_id', as: 'categories' });
    Branch.hasMany(models.Product, { foreignKey: 'branch_id', as: 'products' });
    Branch.hasMany(models.Customer, { foreignKey: 'branch_id', as: 'customers' });
    Branch.hasMany(models.Supplier, { foreignKey: 'branch_id', as: 'suppliers' });
    Branch.hasMany(models.Sale, { foreignKey: 'branch_id', as: 'sales' });
    Branch.hasMany(models.Invoice, { foreignKey: 'branch_id', as: 'invoices' });
    Branch.hasMany(models.Account, { foreignKey: 'branch_id', as: 'accounts' });
    Branch.hasMany(models.JournalEntry, { foreignKey: 'branch_id', as: 'journal_entries' });
    Branch.hasMany(models.Setting, { foreignKey: 'branch_id', as: 'settings' });
  };

  return Branch;
};
