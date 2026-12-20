import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { api, closeDb, createApplication, createCompany, createUser, day, resetData, resetDb } from './helpers.js';

let alice;
let bob;
let acme;

beforeAll(async () => {
  await resetDb();
  alice = await createUser('alice');
  bob = await createUser('bob');
});
beforeEach(async () => {
  await resetData();
  acme = await createCompany(alice);
});
afterAll(closeDb);

const valid = () => ({ company_id: acme.id, title: 'Dev back', source: 'linkedin', contract: 'cdi' });

describe('applications : nominal', () => {
  it('exige un token', async () => {
    expect((await api.get('/api/applications')).status).toBe(401);
    expect((await api.get('/api/applications/to-follow-up')).status).toBe(401);
  });

  it('POST crée (201) avec les défauts, la stack normalisée et l’entreprise', async () => {
    const res = await alice.post('/applications').send({ ...valid(), stack: [' React ', 'NODE', 'react'] });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      user_id: alice.user.id,
      title: 'Dev back',
      status: 'a_postuler',
      stack: ['react', 'node'],
      remote: null,
      company: { id: acme.id, name: 'Acme' },
    });
  });

  it('POST sans stack donne []', async () => {
    expect((await createApplication(alice, acme.id)).stack).toEqual([]);
  });

  it('POST accepte tous les champs, les chaînes vides devenant null', async () => {
    const res = await alice.post('/applications').send({
      ...valid(),
      job_url: 'https://example.com/offre',
      remote: 'hybride',
      salary_min: 40,
      salary_max: 40,
      status: 'postulee',
      applied_at: '2026-01-15',
      next_action_at: '',
      notes: '',
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      job_url: 'https://example.com/offre',
      remote: 'hybride',
      salary_min: 40,
      salary_max: 40,
      status: 'postulee',
      applied_at: '2026-01-15',
      next_action_at: null,
      notes: null,
    });
  });

  it('GET /:id renvoie company et steps', async () => {
    const application = await createApplication(alice, acme.id);
    await alice.post(`/applications/${application.id}/steps`).send({ type: 'rh' });
    const res = await alice.get(`/applications/${application.id}`);
    expect(res.status).toBe(200);
    expect(res.body.company).toMatchObject({ id: acme.id });
    expect(res.body.steps).toHaveLength(1);
    expect(res.body.steps[0]).toMatchObject({ type: 'rh', outcome: 'a_venir' });
  });

  it('PATCH partiel (200) puis DELETE (204)', async () => {
    const application = await createApplication(alice, acme.id, { stack: ['vue'], salary_min: 40 });
    const patch = await alice.patch(`/applications/${application.id}`).send({ status: 'entretien' });
    expect(patch.status).toBe(200);
    expect(patch.body).toMatchObject({ status: 'entretien', stack: ['vue'], salary_min: 40, company: { id: acme.id } });

    expect((await alice.delete(`/applications/${application.id}`)).status).toBe(204);
    expect((await alice.get(`/applications/${application.id}`)).status).toBe(404);
  });

  it('supprimer l’entreprise supprime ses candidatures', async () => {
    const application = await createApplication(alice, acme.id);
    await alice.delete(`/companies/${acme.id}`);
    expect((await alice.get(`/applications/${application.id}`)).status).toBe(404);
  });
});

describe('applications : 404', () => {
  it.each(['999999', 'abc'])('id %s', async (id) => {
    expect((await alice.get(`/applications/${id}`)).status).toBe(404);
    expect((await alice.patch(`/applications/${id}`).send({ title: 'X' })).status).toBe(404);
    expect((await alice.delete(`/applications/${id}`)).status).toBe(404);
  });
});

describe('applications : validation', () => {
  it.each([
    ['title', { title: undefined }],
    ['company_id', { company_id: undefined }],
    ['company_id', { company_id: 'abc' }],
    ['company_id', { company_id: 999999 }],
    ['source', { source: 'pigeon_voyageur' }],
    ['contract', { contract: 'cdi_de_chantier' }],
    ['remote', { remote: 'lune' }],
    ['status', { status: 'ghostee' }],
    ['job_url', { job_url: 'javascript:alert(1)' }],
    ['stack', { stack: 'react' }],
    ['salary_min', { salary_min: -1 }],
    ['salary_min', { salary_min: '40' }],
    ['salary_max', { salary_min: 50, salary_max: 40 }],
    ['applied_at', { applied_at: '15/01/2026' }],
    ['next_action_at', { next_action_at: '2026-02-30' }],
  ])('POST 400 sur %s : %j', async (field, override) => {
    const res = await alice.post('/applications').send({ ...valid(), ...override });
    expect(res.status).toBe(400);
    expect(res.body.message).toEqual(expect.any(String));
    expect(res.body.details).toContainEqual({ field, message: expect.any(String) });
    expect((await alice.get('/applications')).body.total).toBe(0);
  });

  it('PATCH 400 si le salaire devient incohérent avec la valeur déjà en base', async () => {
    const application = await createApplication(alice, acme.id, { salary_min: 40, salary_max: 50 });
    const res = await alice.patch(`/applications/${application.id}`).send({ salary_max: 30 });
    expect(res.status).toBe(400);
    expect((await alice.get(`/applications/${application.id}`)).body.salary_max).toBe(50);
  });
});

describe('GET /applications : filtres et pagination', () => {
  let globex;

  beforeEach(async () => {
    globex = await createCompany(alice, { name: 'Globex', type: 'startup' });
    await createApplication(alice, acme.id, { title: 'A', status: 'postulee', contract: 'cdi', stack: ['react', 'node'] });
    await createApplication(alice, acme.id, { title: 'B', status: 'postulee', contract: 'freelance', stack: ['vue'] });
    await createApplication(alice, globex.id, { title: 'C', status: 'refusee', contract: 'cdi', stack: ['react'] });
  });

  const titles = (res) => res.body.items.map((a) => a.title).sort();

  it('sans filtre : enveloppe { items, total, page, limit } avec company, du plus récent au plus ancien', async () => {
    const res = await alice.get('/applications');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 3, page: 1, limit: 20 });
    expect(res.body.items.map((a) => a.title)).toEqual(['C', 'B', 'A']);
    expect(res.body.items[0].company).toMatchObject({ id: globex.id, name: 'Globex' });
  });

  it.each([
    ['status=postulee', ['A', 'B']],
    ['contract=cdi', ['A', 'C']],
    ['stack=react', ['A', 'C']],
    ['stack=React', ['A', 'C']],
    ['stack=rea', []],
    ['status=postulee&contract=cdi&stack=node', ['A']],
    ['status=offre', []],
    ['status=&contract=&stack=', ['A', 'B', 'C']],
  ])('?%s', async (query, expected) => {
    const res = await alice.get(`/applications?${query}`);
    expect(res.status).toBe(200);
    expect(titles(res)).toEqual(expected);
    expect(res.body.total).toBe(expected.length);
  });

  it('pagine : total constant, pages disjointes', async () => {
    const page1 = await alice.get('/applications?limit=2&page=1');
    expect(page1.body).toMatchObject({ total: 3, page: 1, limit: 2 });
    expect(page1.body.items.map((a) => a.title)).toEqual(['C', 'B']);

    const page2 = await alice.get('/applications?limit=2&page=2');
    expect(page2.body).toMatchObject({ total: 3, page: 2, limit: 2 });
    expect(page2.body.items.map((a) => a.title)).toEqual(['A']);

    const page3 = await alice.get('/applications?limit=2&page=3');
    expect(page3.body).toMatchObject({ total: 3, items: [] });
  });

  it('le total paginé respecte le filtre', async () => {
    const res = await alice.get('/applications?status=postulee&limit=1');
    expect(res.body.total).toBe(2);
    expect(res.body.items).toHaveLength(1);
  });

  it.each(['status=ghostee', 'contract=xyz', 'page=0', 'page=abc', 'limit=0', 'limit=101'])(
    '400 sur ?%s',
    async (query) => {
      const res = await alice.get(`/applications?${query}`);
      expect(res.status).toBe(400);
      expect(res.body.details).toContainEqual({ field: query.split('=')[0], message: expect.any(String) });
    },
  );
});

describe('GET /applications/to-follow-up', () => {
  it('renvoie les relances échues non terminales, la plus ancienne d’abord, avec company', async () => {
    const add = (title, next_action_at, status = 'postulee') =>
      createApplication(alice, acme.id, { title, next_action_at, status });
    await add('aujourd’hui', day(0));
    await add('en retard', day(-10), 'entretien');
    await add('à postuler en retard', day(-2), 'a_postuler');
    await add('futur', day(2));
    await add('sans date', null);
    await add('acceptée', day(-1), 'acceptee');
    await add('refusée', day(-1), 'refusee');
    await add('abandonnée', day(-1), 'abandonnee');

    const res = await alice.get('/applications/to-follow-up');
    expect(res.status).toBe(200);
    expect(res.body.map((a) => a.title)).toEqual(['en retard', 'à postuler en retard', 'aujourd’hui']);
    expect(res.body[0].company).toMatchObject({ id: acme.id });
  });

  it('renvoie [] sans relance', async () => {
    const res = await alice.get('/applications/to-follow-up');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('applications : isolation entre utilisateurs', () => {
  let application;

  beforeEach(async () => {
    application = await createApplication(alice, acme.id, {
      status: 'postulee',
      next_action_at: day(-1),
      stack: ['react'],
    });
  });

  it('Bob ne voit pas la candidature d’Alice dans ses listes', async () => {
    expect((await bob.get('/applications')).body).toMatchObject({ items: [], total: 0 });
    expect((await bob.get('/applications?stack=react')).body.total).toBe(0);
    expect((await bob.get('/applications/to-follow-up')).body).toEqual([]);
  });

  it('Bob reçoit 404 en lecture, modification et suppression', async () => {
    expect((await bob.get(`/applications/${application.id}`)).status).toBe(404);
    expect((await bob.patch(`/applications/${application.id}`).send({ title: 'Piratée' })).status).toBe(404);
    expect((await bob.delete(`/applications/${application.id}`)).status).toBe(404);

    const still = await alice.get(`/applications/${application.id}`);
    expect(still.status).toBe(200);
    expect(still.body.title).toBe('Développeur full-stack JS');
  });

  it('Bob ne peut pas rattacher une candidature à l’entreprise d’Alice (400)', async () => {
    const post = await bob.post('/applications').send(valid());
    expect(post.status).toBe(400);
    expect(post.body.details).toContainEqual({ field: 'company_id', message: expect.any(String) });

    const own = await createApplication(bob, (await createCompany(bob)).id);
    const patch = await bob.patch(`/applications/${own.id}`).send({ company_id: acme.id });
    expect(patch.status).toBe(400);
    expect((await alice.get('/applications')).body.total).toBe(1);
  });

  it('user_id envoyé dans le corps est ignoré', async () => {
    const company = await createCompany(bob);
    const res = await bob.post('/applications').send({ ...valid(), company_id: company.id, user_id: alice.user.id });
    expect(res.status).toBe(201);
    expect(res.body.user_id).toBe(bob.user.id);
    expect((await alice.get('/applications')).body.total).toBe(1);
  });
});
