import { Sequelize } from 'sequelize';
import dbConfig from '../config/database.cjs';
import defineApplication from './application.js';
import defineCompany from './company.js';
import defineInterviewStep from './interviewStep.js';
import defineUser from './user.js';

const config = dbConfig[process.env.NODE_ENV] ?? dbConfig.development;

export const sequelize = new Sequelize(config.database, config.username, config.password, {
  ...config,
  // L'API expose les colonnes telles quelles (snake_case), y compris les horodatages.
  define: { createdAt: 'created_at', updatedAt: 'updated_at' },
});

export const User = defineUser(sequelize);
export const Company = defineCompany(sequelize);
export const Application = defineApplication(sequelize);
export const InterviewStep = defineInterviewStep(sequelize);

const cascade = { onDelete: 'CASCADE' };
User.hasMany(Company, { foreignKey: 'user_id', ...cascade });
User.hasMany(Application, { foreignKey: 'user_id', ...cascade });
Company.hasMany(Application, { as: 'applications', foreignKey: 'company_id', ...cascade });
Application.belongsTo(Company, { as: 'company', foreignKey: 'company_id' });
Application.hasMany(InterviewStep, { as: 'steps', foreignKey: 'application_id', ...cascade });
InterviewStep.belongsTo(Application, { as: 'application', foreignKey: 'application_id' });
