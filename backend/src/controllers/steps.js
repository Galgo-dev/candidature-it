import * as steps from '../services/steps.js';

export const create = async (req, res) =>
  res.status(201).json(await steps.create(req.user.id, req.params.id, req.data));
export const update = async (req, res) => res.json(await steps.update(req.user.id, req.params.id, req.data));
export const remove = async (req, res) => {
  await steps.remove(req.user.id, req.params.id);
  res.status(204).end();
};
