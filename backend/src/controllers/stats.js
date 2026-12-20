import { getStats } from '../services/stats.js';

export const get = async (req, res) => res.json(await getStats(req.user.id));
