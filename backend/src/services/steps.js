import { notFound } from '../middlewares/errorHandler.js';
import { Application, InterviewStep } from '../models/index.js';

// Une étape n'a pas de user_id : la propriété se vérifie à travers sa candidature.
async function get(userId, id) {
  const step = await InterviewStep.findOne({
    where: { id },
    include: { model: Application, as: 'application', where: { user_id: userId }, attributes: [] },
  });
  if (!step) throw notFound();
  return step;
}

export async function create(userId, applicationId, data) {
  if (!(await Application.count({ where: { id: applicationId, user_id: userId } }))) throw notFound();
  return InterviewStep.create({ ...data, application_id: applicationId });
}

export const update = async (userId, id, data) => (await get(userId, id)).update(data);

export const remove = async (userId, id) => (await get(userId, id)).destroy();
