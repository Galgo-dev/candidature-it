import { notFound } from '../middlewares/errorHandler.js';
import { Company } from '../models/index.js';

export const list = (userId) => Company.findAll({ where: { user_id: userId }, order: [['name', 'ASC']] });

export async function get(userId, id) {
  const company = await Company.findOne({ where: { id, user_id: userId } });
  if (!company) throw notFound();
  return company;
}

export const create = (userId, data) => Company.create({ ...data, user_id: userId });

export const update = async (userId, id, data) => (await get(userId, id)).update(data);

export const remove = async (userId, id) => (await get(userId, id)).destroy();
