import request from 'supertest';
import app from '../src/app.js';
import { sequelize } from '../src/models/index.js';

// Garde-fou : resetDb vide les tables, il ne doit jamais viser la base de développement.
if (!sequelize.config.database.endsWith('_test')) {
  throw new Error(`Base de test attendue, reçu « ${sequelize.config.database} »`);
}

export const api = request(app);

export const resetDb = () => sequelize.query('TRUNCATE users RESTART IDENTITY CASCADE');
// Vide entreprises, candidatures et étapes en gardant les comptes (bcrypt coûte cher à chaque test).
export const resetData = () => sequelize.query('TRUNCATE companies RESTART IDENTITY CASCADE');
export const closeDb = () => sequelize.close();

// Client HTTP authentifié : as(token).get('/companies').
export const as = (token) =>
  Object.fromEntries(
    ['get', 'post', 'patch', 'delete'].map((method) => [
      method,
      (url) => api[method](`/api${url}`).set('Authorization', `Bearer ${token}`),
    ]),
  );

export const PASSWORD = 'motdepasse123';

// Inscrit un utilisateur par l'API et renvoie son client authentifié.
export async function createUser(name) {
  const res = await api
    .post('/api/auth/register')
    .send({ email: `${name}@example.com`, password: PASSWORD, name });
  if (res.status !== 201) throw new Error(`register ${res.status} : ${JSON.stringify(res.body)}`);
  return { ...as(res.body.token), token: res.body.token, user: res.body.user };
}

export async function createCompany(user, body = {}) {
  const res = await user.post('/companies').send({ name: 'Acme', type: 'esn', ...body });
  if (res.status !== 201) throw new Error(`company ${res.status} : ${JSON.stringify(res.body)}`);
  return res.body;
}

export async function createApplication(user, company_id, body = {}) {
  const res = await user
    .post('/applications')
    .send({ company_id, title: 'Développeur full-stack JS', source: 'linkedin', contract: 'cdi', ...body });
  if (res.status !== 201) throw new Error(`application ${res.status} : ${JSON.stringify(res.body)}`);
  return res.body;
}

// Date UTC (fuseau de la session Sequelize, donc de CURRENT_DATE) décalée de `days` jours.
export const day = (days = 0) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
