const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: { type: DataTypes.STRING(255), allowNull: false },
      first_name: { type: DataTypes.STRING(100), allowNull: false },
      last_name: { type: DataTypes.STRING(100), allowNull: false },
      phone: DataTypes.STRING(30),
      role_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Roles', key: 'id' },
      },
      branch_id: {
        type: DataTypes.INTEGER,
        references: { model: 'Branches', key: 'id' },
      },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
      last_login_at: DataTypes.DATE,
    },
    {
      tableName: 'Users',
      underscored: true,
      hooks: {
        beforeCreate: async (user) => {
          if (user.password) user.password = await bcrypt.hash(user.password, 10);
        },
        beforeUpdate: async (user) => {
          if (user.changed('password')) user.password = await bcrypt.hash(user.password, 10);
        },
      },
    }
  );

  User.prototype.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  };

  User.associate = (models) => {
    User.belongsTo(models.Role, { foreignKey: 'role_id', as: 'role' });
    User.belongsTo(models.Branch, { foreignKey: 'branch_id', as: 'branch' });
  };

  return User;
};
