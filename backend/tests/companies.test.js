import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { api, closeDb, createCompany, createUser, resetData, resetDb } from './helpers.js';

let alice;
let bob;

beforeAll(async () => {
  await resetDb();
  alice = await createUser('alice');
  bob = await createUser('bob');
});
beforeEach(resetData);
afterAll(closeDb);

describe('companies : nominal', () => {
  it('exige un token', async () => {
    expect((await api.get('/api/companies')).status).toBe(401);
    expect((await api.post('/api/companies').send({ name: 'Acme', type: 'esn' })).status).toBe(401);
  });

  it('POST crée (201) puis GET liste par nom', async () => {
    const res = await alice
      .post('/companies')
      .send({ name: 'Zenika', type: 'esn', website: 'https://zenika.com', notes: 'Paris' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      user_id: alice.user.id,
      name: 'Zenika',
      type: 'esn',
      website: 'https://zenika.com',
      notes: 'Paris',
    });
    await createCompany(alice, { name: 'Alan', type: 'startup' });

    const list = await alice.get('/companies');
    expect(list.status).toBe(200);
    expect(list.body.map((c) => c.name)).toEqual(['Alan', 'Zenika']);
  });

  it('GET, PATCH partiel et DELETE sur /:id', async () => {
    const company = await createCompany(alice, { notes: 'à garder' });

    const get = await alice.get(`/companies/${company.id}`);
    expect(get.status).toBe(200);
    expect(get.body.name).toBe('Acme');

    const patch = await alice.patch(`/companies/${company.id}`).send({ type: 'startup' });
    expect(patch.status).toBe(200);
    expect(patch.body).toMatchObject({ name: 'Acme', type: 'startup', notes: 'à garder' });

    expect((await alice.delete(`/companies/${company.id}`)).status).toBe(204);
    expect((await alice.get(`/companies/${company.id}`)).status).toBe(404);
  });
});

describe('companies : 404', () => {
  it.each(['999999', 'abc', '1.5', '99999999999999999999'])('id %s', async (id) => {
    for (const res of [
      await alice.get(`/companies/${id}`),
      await alice.patch(`/companies/${id}`).send({ name: 'X' }),
      await alice.delete(`/companies/${id}`),
    ]) {
      expect(res.status).toBe(404);
      expect(res.body.message).toEqual(expect.any(String));
    }
  });
});

describe('companies : validation', () => {
  it.each([
    ['name', { type: 'esn' }],
    ['name', { name: '   ', type: 'esn' }],
    ['type', { name: 'Acme' }],
    ['type', { name: 'Acme', type: 'licorne' }],
    ['website', { name: 'Acme', type: 'esn', website: 'pas une url' }],
    ['website', { name: 'Acme', type: 'esn', website: 'javascript:alert(1)' }],
  ])('POST 400 sur %s : %j', async (field, body) => {
    const res = await alice.post('/companies').send(body);
    expect(res.status).toBe(400);
    expect(res.body.details).toContainEqual({ field, message: expect.any(String) });
  });

  it('PATCH 400 sur un type inconnu, sans modifier la ligne', async () => {
    const company = await createCompany(alice);
    const res = await alice.patch(`/companies/${company.id}`).send({ type: 'licorne' });
    expect(res.status).toBe(400);
    expect((await alice.get(`/companies/${company.id}`)).body.type).toBe('esn');
  });

  it('409 si le nom existe déjà chez le même utilisateur (POST et PATCH)', async () => {
    await createCompany(alice, { name: 'Acme' });
    const other = await createCompany(alice, { name: 'Autre' });
    expect((await alice.post('/companies').send({ name: 'Acme', type: 'startup' })).status).toBe(409);
    expect((await alice.patch(`/companies/${other.id}`).send({ name: 'Acme' })).status).toBe(409);
  });
});

describe('companies : isolation entre utilisateurs', () => {
  it('le même nom est permis chez deux utilisateurs', async () => {
    await createCompany(alice, { name: 'Acme' });
    expect((await bob.post('/companies').send({ name: 'Acme', type: 'esn' })).status).toBe(201);
  });

  it('Bob ne voit, ne modifie ni ne supprime l’entreprise d’Alice (404)', async () => {
    const company = await createCompany(alice);

    expect((await bob.get('/companies')).body).toEqual([]);
    expect((await bob.get(`/companies/${company.id}`)).status).toBe(404);
    expect((await bob.patch(`/companies/${company.id}`).send({ name: 'Piratée' })).status).toBe(404);
    expect((await bob.delete(`/companies/${company.id}`)).status).toBe(404);

    const still = await alice.get(`/companies/${company.id}`);
    expect(still.status).toBe(200);
    expect(still.body.name).toBe('Acme');
  });

  it('user_id envoyé dans le corps est ignoré', async () => {
    const res = await bob.post('/companies').send({ name: 'Acme', type: 'esn', user_id: alice.user.id });
    expect(res.status).toBe(201);
    expect(res.body.user_id).toBe(bob.user.id);
    expect((await alice.get('/companies')).body).toEqual([]);
  });
});
