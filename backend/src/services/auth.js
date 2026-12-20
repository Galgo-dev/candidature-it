import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { HttpError } from '../middlewares/errorHandler.js';
import { User } from '../models/index.js';

const session = (user) => ({
  token: jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' }),
  user,
});

// L'unicité de l'email est garantie par la base : le 409 vient du handler d'erreurs.
export const register = async (data) => session(await User.create(data));

// shortcut: pas de limite de tentatives de connexion, ajouter un rate limit avant une mise en ligne publique.
export async function login({ email, password }) {
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Email ou mot de passe incorrect');
  }
  return session(user);
}
