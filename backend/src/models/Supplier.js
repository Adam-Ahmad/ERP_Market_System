module.exports = (sequelize, DataTypes) => {
  const Supplier = sequelize.define(
    'Supplier',
    {
      name: { type: DataTypes.STRING(150), allowNull: false },
      contact_person: DataTypes.STRING(150),
      email: DataTypes.STRING(150),
      phone: DataTypes.STRING(30),
      address: DataTypes.TEXT,
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      tax_id: DataTypes.STRING(50),
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { tableName: 'Suppliers', underscored: true }
  );

  Supplier.associate = (models) => {
    Supplier.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
  };

  return Supplier;
};
