module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define(
    'Role',
    {
      name: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      description: DataTypes.TEXT,
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      is_system: { type: DataTypes.BOOLEAN, defaultValue: false },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { tableName: 'Roles', underscored: true }
  );

  Role.associate = (models) => {
    Role.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
    Role.hasMany(models.User, { foreignKey: 'role_id', as: 'users' });
    Role.belongsToMany(models.Permission, {
      through: 'RolePermissions',
      foreignKey: 'role_id',
      otherKey: 'permission_id',
      as: 'permissions',
    });
  };

  return Role;
};
