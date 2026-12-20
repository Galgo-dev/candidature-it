import { DataTypes } from 'sequelize';
import { COMPANY_TYPES } from '../constants.js';

export default (sequelize) =>
  sequelize.define(
    'Company',
    {
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      type: { type: DataTypes.ENUM(...COMPANY_TYPES), allowNull: false },
      website: { type: DataTypes.STRING, validate: { isUrl: true } },
      notes: { type: DataTypes.TEXT },
    },
    {
      tableName: 'companies',
      indexes: [{ unique: true, fields: ['user_id', 'name'], name: 'companies_user_id_name_unique' }],
    },
  );
