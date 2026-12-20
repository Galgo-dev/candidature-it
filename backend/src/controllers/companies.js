import * as companies from '../services/companies.js';

export const list = async (req, res) => res.json(await companies.list(req.user.id));
export const get = async (req, res) => res.json(await companies.get(req.user.id, req.params.id));
export const create = async (req, res) => res.status(201).json(await companies.create(req.user.id, req.data));
export const update = async (req, res) => res.json(await companies.update(req.user.id, req.params.id, req.data));
export const remove = async (req, res) => {
  await companies.remove(req.user.id, req.params.id);
  res.status(204).end();
};
