module.exports = (sequelize, DataTypes) => {
  const Sale = sequelize.define(
    'Sale',
    {
      invoice_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      customer_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Customers', key: 'id' },
      },
      user_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Users', key: 'id' },
      },
      subtotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      tax: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      discount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      total: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      payment_method: {
        type: DataTypes.ENUM('cash', 'card', 'bank_transfer', 'wallet', 'credit'),
        defaultValue: 'cash',
      },
      status: {
        type: DataTypes.ENUM('draft', 'completed', 'cancelled', 'refunded'),
        defaultValue: 'completed',
      },
      sale_date: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: 'Sales', underscored: true }
  );

  Sale.associate = (models) => {
    Sale.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    Sale.belongsTo(models.Customer, { foreignKey: 'customer_id', as: 'customer' });
    Sale.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    Sale.hasMany(models.SaleItem, { foreignKey: 'sale_id', as: 'items' });
  };

  return Sale;
};
