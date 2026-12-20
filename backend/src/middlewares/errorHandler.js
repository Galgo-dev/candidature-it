import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFound = () => new HttpError(404, 'Ressource introuvable');

// eslint-disable-next-line no-unused-vars -- Express reconnaît un handler d'erreurs à ses 4 arguments.
export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
    return res.status(400).json({ message: 'Données invalides', details });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    const details = err.errors
      .filter((e) => e.path !== 'user_id')
      .map((e) => ({ field: e.path, message: 'Cette valeur est déjà utilisée' }));
    return res.status(409).json({ message: 'Cette ressource existe déjà', details });
  }
  if (err.name === 'SequelizeValidationError') {
    const details = err.errors.map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ message: 'Données invalides', details });
  }
  // HttpError, ou erreur 4xx d'Express (JSON mal formé, corps trop gros).
  if (err.status >= 400 && err.status < 500) {
    const message = err instanceof HttpError ? err.message : 'Requête invalide';
    return res.status(err.status).json({ message, details: err.details });
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
}
