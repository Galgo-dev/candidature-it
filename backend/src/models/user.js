import bcrypt from 'bcrypt';
import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
      password: { type: DataTypes.STRING, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
    },
    {
      tableName: 'users',
      defaultScope: { attributes: { exclude: ['password'] } },
      hooks: {
        async beforeSave(user) {
          if (user.changed('password')) user.password = await bcrypt.hash(user.password, 10);
        },
      },
    },
  );

  // Le defaultScope ne couvre pas l'instance renvoyée par create() ni User.unscoped().
  User.prototype.toJSON = function toJSON() {
    const { password, ...rest } = this.get();
    return rest;
  };

  return User;
};
