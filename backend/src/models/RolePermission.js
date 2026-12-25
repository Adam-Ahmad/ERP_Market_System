module.exports = (sequelize, DataTypes) => {
  const RolePermission = sequelize.define(
    'RolePermission',
    {
      role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Roles', key: 'id' },
      },
      permission_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Permissions', key: 'id' },
      },
    },
    { tableName: 'RolePermissions', underscored: true }
  );

  return RolePermission;
};
