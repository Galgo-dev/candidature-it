import * as applications from '../services/applications.js';

export const list = async (req, res) => res.json(await applications.list(req.user.id, req.data));
export const toFollowUp = async (req, res) => res.json(await applications.toFollowUp(req.user.id));
export const get = async (req, res) => res.json(await applications.get(req.user.id, req.params.id));
export const create = async (req, res) => res.status(201).json(await applications.create(req.user.id, req.data));
export const update = async (req, res) => res.json(await applications.update(req.user.id, req.params.id, req.data));
export const remove = async (req, res) => {
  await applications.remove(req.user.id, req.params.id);
  res.status(204).end();
};
