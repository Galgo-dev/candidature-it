import { DataTypes } from 'sequelize';
import { STEP_OUTCOMES, STEP_TYPES } from '../constants.js';

export default (sequelize) =>
  sequelize.define(
    'InterviewStep',
    {
      application_id: { type: DataTypes.INTEGER, allowNull: false },
      type: { type: DataTypes.ENUM(...STEP_TYPES), allowNull: false },
      scheduled_at: { type: DataTypes.DATE },
      outcome: { type: DataTypes.ENUM(...STEP_OUTCOMES), allowNull: false, defaultValue: 'a_venir' },
      notes: { type: DataTypes.TEXT },
    },
    { tableName: 'interview_steps' },
  );
