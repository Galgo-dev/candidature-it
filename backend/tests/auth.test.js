import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { User } from '../src/models/index.js';
import { api, as, closeDb, createUser, PASSWORD, resetDb } from './helpers.js';

beforeEach(resetDb);
afterAll(closeDb);

const body = { email: 'alice@example.com', password: PASSWORD, name: 'Alice' };

describe('GET /health', () => {
  it('répond sans authentification', async () => {
    const res = await api.get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('POST /auth/register', () => {
  it('crée le compte et renvoie un token utilisable, sans le mot de passe', async () => {
    const res = await api.post('/api/auth/register').send(body);
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'alice@example.com', name: 'Alice' });
    expect(res.body.user).not.toHaveProperty('password');
    expect((await as(res.body.token).get('/auth/me')).status).toBe(200);
  });

  it('hashe le mot de passe en base', async () => {
    await api.post('/api/auth/register').send(body);
    const user = await User.unscoped().findOne({ where: { email: body.email } });
    expect(user.password).not.toBe(PASSWORD);
    expect(user.password).toMatch(/^\$2/);
  });

  it('409 si l’email existe déjà, même avec une autre casse', async () => {
    await api.post('/api/auth/register').send(body);
    const res = await api.post('/api/auth/register').send({ ...body, email: 'ALICE@example.com' });
    expect(res.status).toBe(409);
    expect(res.body.message).toEqual(expect.any(String));
  });

  it.each([
    ['email', { ...body, email: 'pas-un-email' }],
    ['password', { ...body, password: 'court' }],
    ['name', { ...body, name: undefined }],
  ])('400 avec le champ %s en détail', async (field, invalid) => {
    const res = await api.post('/api/auth/register').send(invalid);
    expect(res.status).toBe(400);
    expect(res.body.message).toEqual(expect.any(String));
    expect(res.body.details).toContainEqual({ field, message: expect.any(String) });
  });
});

describe('POST /auth/login', () => {
  beforeEach(() => api.post('/api/auth/register').send(body));

  it('renvoie token et user', async () => {
    const res = await api.post('/api/auth/login').send({ email: body.email, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: body.email, name: 'Alice' });
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('401 si le mot de passe est faux', async () => {
    const res = await api.post('/api/auth/login').send({ email: body.email, password: 'mauvais-mdp' });
    expect(res.status).toBe(401);
    expect(res.body).not.toHaveProperty('token');
  });

  it('401 si le compte n’existe pas', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'inconnu@example.com', password: PASSWORD });
    expect(res.status).toBe(401);
  });

  it('400 sans mot de passe', async () => {
    const res = await api.post('/api/auth/login').send({ email: body.email });
    expect(res.status).toBe(400);
  });
});

describe('GET /auth/me', () => {
  it('renvoie l’utilisateur du token', async () => {
    const alice = await createUser('alice');
    await createUser('bob');
    const res = await alice.get('/auth/me');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: alice.user.id, email: 'alice@example.com' });
    expect(res.body).not.toHaveProperty('password');
  });

  it('401 sans token, avec un token invalide ou un compte supprimé', async () => {
    expect((await api.get('/api/auth/me')).status).toBe(401);
    expect((await as('n.importe.quoi').get('/auth/me')).status).toBe(401);
    const alice = await createUser('alice');
    await User.destroy({ where: { id: alice.user.id } });
    expect((await alice.get('/auth/me')).status).toBe(401);
  });
});
