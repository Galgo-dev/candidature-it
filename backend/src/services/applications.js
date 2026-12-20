import { Op } from 'sequelize';
import { TERMINAL_STATUSES } from '../constants.js';
import { HttpError, notFound } from '../middlewares/errorHandler.js';
import { Application, Company, InterviewStep, sequelize } from '../models/index.js';

const company = { model: Company, as: 'company' };
const steps = { model: InterviewStep, as: 'steps' };

const invalid = (field, message) => new HttpError(400, 'Données invalides', [{ field, message }]);

// Règles qui dépendent de la ligne complète (PATCH partiel compris), donc vérifiées après fusion.
async function check(application) {
  const { salary_min, salary_max, company_id, user_id } = application;
  if (salary_min != null && salary_max != null && salary_min > salary_max) {
    throw invalid('salary_max', 'Le salaire maximum doit être supérieur ou égal au minimum');
  }
  if (application.changed('company_id') && !(await Company.count({ where: { id: company_id, user_id } }))) {
    throw invalid('company_id', 'Entreprise inconnue');
  }
}

export async function list(userId, { status, contract, stack, page, limit }) {
  const where = { user_id: userId };
  if (status) where.status = status;
  if (contract) where.contract = contract;
  if (stack) where.stack = { [Op.contains]: [stack] };
  const { rows, count } = await Application.findAndCountAll({
    where,
    include: company,
    order: [['created_at', 'DESC'], ['id', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
  return { items: rows, total: count, page, limit };
}

export const toFollowUp = (userId) =>
  Application.findAll({
    where: {
      user_id: userId,
      next_action_at: { [Op.lte]: sequelize.literal('CURRENT_DATE') },
      status: { [Op.notIn]: TERMINAL_STATUSES },
    },
    include: company,
    order: [['next_action_at', 'ASC'], ['id', 'ASC']],
  });

export async function get(userId, id) {
  const application = await Application.findOne({
    where: { id, user_id: userId },
    include: [company, steps],
    order: [[steps, 'scheduled_at', 'ASC'], [steps, 'id', 'ASC']],
  });
  if (!application) throw notFound();
  return application;
}

export async function create(userId, data) {
  const application = Application.build({ ...data, user_id: userId });
  await check(application);
  await application.save();
  return get(userId, application.id);
}

export async function update(userId, id, data) {
  const application = await Application.findOne({ where: { id, user_id: userId } });
  if (!application) throw notFound();
  application.set(data);
  await check(application);
  await application.save();
  return get(userId, id);
}

export const remove = async (userId, id) => (await get(userId, id)).destroy();
