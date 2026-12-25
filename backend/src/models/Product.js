module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define(
    'Product',
    {
      sku: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(200), allowNull: false },
      description: DataTypes.TEXT,
      category_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Categories', key: 'id' },
      },
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      purchase_price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      sale_price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      stock_quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      min_stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      unit: { type: DataTypes.STRING(20), defaultValue: 'pcs' },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { tableName: 'Products', underscored: true }
  );

  Product.associate = (models) => {
    Product.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
    Product.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    Product.hasMany(models.SaleItem, { foreignKey: 'product_id', as: 'sale_items' });
  };

  return Product;
};
