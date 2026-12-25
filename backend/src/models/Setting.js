module.exports = (sequelize, DataTypes) => {
  const Setting = sequelize.define(
    'Setting',
    {
      key: { type: DataTypes.STRING(100), allowNull: false },
      value: DataTypes.TEXT,
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
    },
    { tableName: 'Settings', underscored: true }
  );

  Setting.associate = (models) => {
    Setting.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
  };

  return Setting;
};
