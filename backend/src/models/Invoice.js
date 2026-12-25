module.exports = (sequelize, DataTypes) => {
  const Invoice = sequelize.define(
    'Invoice',
    {
      invoice_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      type: {
        type: DataTypes.ENUM('sale', 'purchase'),
        allowNull: false,
      },
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      customer_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Customers', key: 'id' },
      },
      sale_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Sales', key: 'id' },
      },
      amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      paid_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      due_date: DataTypes.DATE,
      status: {
        type: DataTypes.ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled'),
        defaultValue: 'sent',
      },
    },
    { tableName: 'Invoices', underscored: true }
  );

  Invoice.associate = (models) => {
    Invoice.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    Invoice.belongsTo(models.Customer, { foreignKey: 'customer_id', as: 'customer' });
    Invoice.belongsTo(models.Sale, { foreignKey: 'sale_id', as: 'sale' });
  };

  return Invoice;
};
