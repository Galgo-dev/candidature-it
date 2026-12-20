import { DataTypes } from 'sequelize';
import { CONTRACTS, REMOTES, SOURCES, STATUSES } from '../constants.js';

export default (sequelize) =>
  sequelize.define(
    'Application',
    {
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      company_id: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING, allowNull: false },
      job_url: { type: DataTypes.STRING, validate: { isUrl: true } },
      source: { type: DataTypes.ENUM(...SOURCES), allowNull: false },
      contract: { type: DataTypes.ENUM(...CONTRACTS), allowNull: false },
      remote: { type: DataTypes.ENUM(...REMOTES) },
      // shortcut: pas de référentiel de technologies, normalisation en minuscules seulement ; passer à une table si on veut de l'autocomplétion ou des alias (js/javascript).
      stack: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false, defaultValue: [] },
      salary_min: { type: DataTypes.INTEGER },
      salary_max: { type: DataTypes.INTEGER },
      status: { type: DataTypes.ENUM(...STATUSES), allowNull: false, defaultValue: 'a_postuler' },
      applied_at: { type: DataTypes.DATEONLY },
      next_action_at: { type: DataTypes.DATEONLY },
      notes: { type: DataTypes.TEXT },
    },
    { tableName: 'applications' },
  );
