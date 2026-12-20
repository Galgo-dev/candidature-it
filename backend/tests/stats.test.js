import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { computeStats } from '../src/services/stats.js';
import { api, closeDb, createApplication, createCompany, createUser, resetData, resetDb } from './helpers.js';

const ZERO = { a_postuler: 0, postulee: 0, entretien: 0, offre: 0, acceptee: 0, refusee: 0, abandonnee: 0 };
const apps = (...statuses) => statuses.map((status) => ({ status, stack: [] }));

describe('computeStats (unitaire, sans base)', () => {
  it('sans candidature : 7 statuts à 0, taux 0, pas de stack', () => {
    expect(computeStats([])).toEqual({ byStatus: ZERO, responseRate: 0, topStack: [] });
  });

  it('compte les candidatures par statut', () => {
    const { byStatus } = computeStats(apps('postulee', 'postulee', 'refusee', 'a_postuler'));
    expect(byStatus).toEqual({ ...ZERO, postulee: 2, refusee: 1, a_postuler: 1 });
  });

  it('taux de réponse 0 quand rien n’est envoyé (pas de division par zéro)', () => {
    expect(computeStats(apps('a_postuler', 'a_postuler')).responseRate).toBe(0);
  });

  it('taux de réponse = (entretien + offre + acceptée + refusée) / tout sauf a_postuler', () => {
    // 4 réponses sur 6 envoyées : postulee et abandonnee sont envoyées mais sans réponse.
    const all = apps('a_postuler', 'postulee', 'entretien', 'offre', 'acceptee', 'refusee', 'abandonnee');
    expect(computeStats(all).responseRate).toBeCloseTo(4 / 6);
    expect(computeStats(apps('postulee', 'abandonnee')).responseRate).toBe(0);
    expect(computeStats(apps('a_postuler', 'refusee')).responseRate).toBe(1);
  });

  it('topStack : trié par nombre décroissant puis par nom', () => {
    const { topStack } = computeStats([
      { status: 'postulee', stack: ['react', 'node'] },
      { status: 'refusee', stack: ['react', 'vue'] },
      { status: 'a_postuler', stack: ['react', 'node', 'angular'] },
    ]);
    expect(topStack).toEqual([
      { name: 'react', count: 3 },
      { name: 'node', count: 2 },
      { name: 'angular', count: 1 },
      { name: 'vue', count: 1 },
    ]);
  });

  it('topStack : limité aux 10 technologies les plus demandées', () => {
    const names = Array.from({ length: 12 }, (_, i) => `tech${String(i).padStart(2, '0')}`);
    const { topStack } = computeStats([
      { status: 'postulee', stack: names },
      { status: 'postulee', stack: ['tech11'] },
    ]);
    expect(topStack).toHaveLength(10);
    expect(topStack[0]).toEqual({ name: 'tech11', count: 2 });
    expect(topStack.map((t) => t.name)).not.toContain('tech10');
  });
});

describe('GET /stats', () => {
  let alice;
  let bob;

  beforeAll(async () => {
    await resetDb();
    alice = await createUser('alice');
    bob = await createUser('bob');
  });
  beforeEach(resetData);
  afterAll(closeDb);

  it('exige un token', async () => {
    expect((await api.get('/api/stats')).status).toBe(401);
  });

  it('renvoie des zéros pour un compte vide', async () => {
    const res = await alice.get('/stats');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ byStatus: ZERO, responseRate: 0, topStack: [] });
  });

  it('agrège les candidatures de l’utilisateur, et seulement les siennes', async () => {
    const acme = await createCompany(alice);
    await createApplication(alice, acme.id, { status: 'postulee', stack: ['react', 'node'] });
    await createApplication(alice, acme.id, { status: 'entretien', stack: ['react'] });
    await createApplication(alice, acme.id, { status: 'a_postuler', stack: ['vue'] });
    const globex = await createCompany(bob, { name: 'Globex' });
    await createApplication(bob, globex.id, { status: 'refusee', stack: ['php'] });

    const res = await alice.get('/stats');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      byStatus: { ...ZERO, postulee: 1, entretien: 1, a_postuler: 1 },
      responseRate: 0.5,
      topStack: [
        { name: 'react', count: 2 },
        { name: 'node', count: 1 },
        { name: 'vue', count: 1 },
      ],
    });

    expect((await bob.get('/stats')).body).toEqual({
      byStatus: { ...ZERO, refusee: 1 },
      responseRate: 1,
      topStack: [{ name: 'php', count: 1 }],
    });
  });
});
