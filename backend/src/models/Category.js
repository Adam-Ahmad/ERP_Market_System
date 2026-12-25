module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define(
    'Category',
    {
      name: { type: DataTypes.STRING(100), allowNull: false },
      description: DataTypes.TEXT,
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
    },
    { tableName: 'Categories', underscored: true }
  );

  Category.associate = (models) => {
    Category.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    Category.hasMany(models.Product, { foreignKey: 'category_id', as: 'products' });
  };

  return Category;
};
