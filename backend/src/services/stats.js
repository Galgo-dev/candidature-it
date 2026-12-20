import { STATUSES } from '../constants.js';
import { Application } from '../models/index.js';

const ANSWERED = ['entretien', 'offre', 'acceptee', 'refusee'];

// Fonction pure (testable sans base) : applications = [{ status, stack }].
export function computeStats(applications) {
  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  const stackCounts = new Map();
  for (const { status, stack } of applications) {
    byStatus[status] += 1;
    for (const name of stack) stackCounts.set(name, (stackCounts.get(name) ?? 0) + 1);
  }
  const sent = applications.length - byStatus.a_postuler;
  const answered = ANSWERED.reduce((sum, status) => sum + byStatus[status], 0);
  const topStack = [...stackCounts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 10);
  // responseRate est un ratio entre 0 et 1.
  return { byStatus, responseRate: sent ? answered / sent : 0, topStack };
}

// shortcut: agrégation en mémoire sur toutes les candidatures de l'utilisateur, passer à du SQL (GROUP BY, unnest) au-delà de quelques milliers de lignes.
export const getStats = async (userId) =>
  computeStats(await Application.findAll({ where: { user_id: userId }, attributes: ['status', 'stack'], raw: true }));
