import { Router } from 'express';
import * as applications from '../controllers/applications.js';
import * as authController from '../controllers/auth.js';
import * as companies from '../controllers/companies.js';
import * as stats from '../controllers/stats.js';
import * as steps from '../controllers/steps.js';
import { auth } from '../middlewares/auth.js';
import { notFound } from '../middlewares/errorHandler.js';
import { validate } from '../middlewares/validate.js';
import {
  applicationQuerySchema,
  applicationSchema,
  companySchema,
  loginSchema,
  registerSchema,
  stepSchema,
} from '../schemas.js';

const router = Router();

// Un id qui n'est pas un entier PostgreSQL plausible ne peut désigner aucune ressource : 404 plutôt qu'une erreur SQL.
router.param('id', (req, res, next, id) => next(/^\d{1,9}$/.test(id) ? undefined : notFound()));

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.post('/auth/register', validate(registerSchema), authController.register);
router.post('/auth/login', validate(loginSchema), authController.login);

router.use(auth);

router.get('/auth/me', authController.me);

router.get('/companies', companies.list);
router.post('/companies', validate(companySchema), companies.create);
router.get('/companies/:id', companies.get);
router.patch('/companies/:id', validate(companySchema.partial()), companies.update);
router.delete('/companies/:id', companies.remove);

router.get('/applications', validate(applicationQuerySchema, 'query'), applications.list);
router.post('/applications', validate(applicationSchema), applications.create);
// Avant /applications/:id, sinon « to-follow-up » serait pris pour un id.
router.get('/applications/to-follow-up', applications.toFollowUp);
router.get('/applications/:id', applications.get);
router.patch('/applications/:id', validate(applicationSchema.partial()), applications.update);
router.delete('/applications/:id', applications.remove);

router.post('/applications/:id/steps', validate(stepSchema), steps.create);
router.patch('/steps/:id', validate(stepSchema.partial()), steps.update);
router.delete('/steps/:id', steps.remove);

router.get('/stats', stats.get);

export default router;
