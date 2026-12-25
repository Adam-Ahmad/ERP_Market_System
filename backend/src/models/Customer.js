module.exports = (sequelize, DataTypes) => {
  const Customer = sequelize.define(
    'Customer',
    {
      name: { type: DataTypes.STRING(150), allowNull: false },
      email: DataTypes.STRING(150),
      phone: DataTypes.STRING(30),
      address: DataTypes.TEXT,
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      customer_type: {
        type: DataTypes.ENUM('retail', 'wholesale', 'corporate'),
        defaultValue: 'retail',
      },
      tax_id: DataTypes.STRING(50),
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { tableName: 'Customers', underscored: true }
  );

  Customer.associate = (models) => {
    Customer.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    Customer.hasMany(models.Sale, { foreignKey: 'customer_id', as: 'sales' });
    Customer.hasMany(models.Invoice, { foreignKey: 'customer_id', as: 'invoices' });
  };

  return Customer;
};
