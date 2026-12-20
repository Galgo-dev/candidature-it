import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { InterviewStep } from '../src/models/index.js';
import { api, closeDb, createApplication, createCompany, createUser, resetData, resetDb } from './helpers.js';

let alice;
let bob;
let application;

beforeAll(async () => {
  await resetDb();
  alice = await createUser('alice');
  bob = await createUser('bob');
});
beforeEach(async () => {
  await resetData();
  application = await createApplication(alice, (await createCompany(alice)).id);
});
afterAll(closeDb);

const steps = () => `/applications/${application.id}/steps`;
const createStep = async (body = { type: 'technique' }) => (await alice.post(steps()).send(body)).body;

describe('steps : nominal', () => {
  it('exige un token', async () => {
    expect((await api.post(`/api${steps()}`).send({ type: 'rh' })).status).toBe(401);
    expect((await api.patch('/api/steps/1').send({ outcome: 'reussie' })).status).toBe(401);
    expect((await api.delete('/api/steps/1')).status).toBe(401);
  });

  it('POST crée (201) avec outcome a_venir par défaut', async () => {
    const res = await alice.post(steps()).send({ type: 'live_coding' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      application_id: application.id,
      type: 'live_coding',
      outcome: 'a_venir',
    });
  });

  it('POST accepte une date ISO avec fuseau et celle d’un input datetime-local', async () => {
    const iso = await alice.post(steps()).send({ type: 'rh', scheduled_at: '2026-03-01T09:30:00.000Z', notes: 'visio' });
    expect(iso.status).toBe(201);
    expect(iso.body).toMatchObject({ scheduled_at: '2026-03-01T09:30:00.000Z', notes: 'visio' });

    const local = await alice.post(steps()).send({ type: 'rh', scheduled_at: '2026-03-01T09:30' });
    expect(local.status).toBe(201);
    expect(local.body.scheduled_at).toEqual(expect.any(String));
  });

  it('les étapes sortent triées par date dans GET /applications/:id', async () => {
    await alice.post(steps()).send({ type: 'final', scheduled_at: '2026-03-10T10:00:00Z' });
    await alice.post(steps()).send({ type: 'rh', scheduled_at: '2026-03-01T10:00:00Z' });
    const res = await alice.get(`/applications/${application.id}`);
    expect(res.body.steps.map((s) => s.type)).toEqual(['rh', 'final']);
  });

  it('PATCH partiel (200) puis DELETE (204)', async () => {
    const step = await createStep({ type: 'technique', notes: 'à garder' });
    const patch = await alice.patch(`/steps/${step.id}`).send({ outcome: 'reussie' });
    expect(patch.status).toBe(200);
    expect(patch.body).toMatchObject({ id: step.id, type: 'technique', outcome: 'reussie', notes: 'à garder' });

    expect((await alice.delete(`/steps/${step.id}`)).status).toBe(204);
    expect((await alice.get(`/applications/${application.id}`)).body.steps).toEqual([]);
    expect((await alice.delete(`/steps/${step.id}`)).status).toBe(404);
  });

  it('supprimer la candidature supprime ses étapes', async () => {
    const step = await createStep();
    await alice.delete(`/applications/${application.id}`);
    expect(await InterviewStep.findByPk(step.id)).toBeNull();
  });
});

describe('steps : 404', () => {
  it.each(['999999', 'abc'])('id %s', async (id) => {
    expect((await alice.post(`/applications/${id}/steps`).send({ type: 'rh' })).status).toBe(404);
    expect((await alice.patch(`/steps/${id}`).send({ outcome: 'reussie' })).status).toBe(404);
    expect((await alice.delete(`/steps/${id}`)).status).toBe(404);
  });
});

describe('steps : validation', () => {
  it.each([
    ['type', {}],
    ['type', { type: 'karaoke' }],
    ['outcome', { type: 'rh', outcome: 'bof' }],
    ['scheduled_at', { type: 'rh', scheduled_at: 'demain matin' }],
  ])('POST 400 sur %s : %j', async (field, body) => {
    const res = await alice.post(steps()).send(body);
    expect(res.status).toBe(400);
    expect(res.body.details).toContainEqual({ field, message: expect.any(String) });
  });

  it('PATCH 400 sur un outcome inconnu, sans modifier la ligne', async () => {
    const step = await createStep();
    const res = await alice.patch(`/steps/${step.id}`).send({ outcome: 'bof' });
    expect(res.status).toBe(400);
    expect((await InterviewStep.findByPk(step.id)).outcome).toBe('a_venir');
  });
});

describe('steps : isolation entre utilisateurs', () => {
  it('Bob ne peut ni ajouter, ni modifier, ni supprimer une étape d’Alice (404)', async () => {
    const step = await createStep();

    expect((await bob.post(steps()).send({ type: 'rh' })).status).toBe(404);
    expect((await bob.patch(`/steps/${step.id}`).send({ outcome: 'echouee' })).status).toBe(404);
    expect((await bob.delete(`/steps/${step.id}`)).status).toBe(404);

    const { body } = await alice.get(`/applications/${application.id}`);
    expect(body.steps).toHaveLength(1);
    expect(body.steps[0]).toMatchObject({ id: step.id, outcome: 'a_venir' });
  });

  it('application_id envoyé dans le corps ne déplace pas l’étape', async () => {
    const bobApplication = await createApplication(bob, (await createCompany(bob)).id);
    const step = (await bob.post(`/applications/${bobApplication.id}/steps`).send({ type: 'rh' })).body;

    const post = await bob
      .post(`/applications/${bobApplication.id}/steps`)
      .send({ type: 'rh', application_id: application.id });
    expect(post.body.application_id).toBe(bobApplication.id);
    await bob.patch(`/steps/${step.id}`).send({ application_id: application.id });

    expect((await alice.get(`/applications/${application.id}`)).body.steps).toEqual([]);
  });
});
