import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { HttpError } from './errorHandler.js';

export async function auth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  let payload;
  try {
    if (scheme !== 'Bearer') throw new Error('schéma inattendu');
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Authentification requise');
  }
  // Un jeton valide dont le compte a disparu ne doit pas passer.
  req.user = await User.findByPk(payload.sub);
  if (!req.user) throw new HttpError(401, 'Authentification requise');
  next();
}
