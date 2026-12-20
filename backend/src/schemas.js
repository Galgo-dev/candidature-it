import { z } from 'zod';
import { COMPANY_TYPES, CONTRACTS, REMOTES, SOURCES, STATUSES, STEP_OUTCOMES, STEP_TYPES } from './constants.js';

z.config(z.locales.fr());

// Un champ de formulaire laissé vide arrive en '' : on le traite comme absent (null).
const optional = (schema) => z.preprocess((value) => (value === '' ? null : value), schema.nullish());

const text = z.string().trim().min(1).max(255);
const notes = optional(z.string().max(10000));
// http(s) seulement : ces URL finissent dans des liens côté front (pas de javascript:).
const url = optional(z.url({ protocol: /^https?$/ }).max(255));
const date = optional(z.iso.date());
const salary = optional(z.int().min(0).max(100000));

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
  // bcrypt ignore tout ce qui dépasse 72 octets.
  password: z.string().min(8).max(72),
  name: text,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string().min(1),
});

export const companySchema = z.object({
  name: text,
  type: z.enum(COMPANY_TYPES),
  website: url,
  notes,
});

// Pas de .default() ici : il s'appliquerait aussi au PATCH (.partial()) ; les défauts sont ceux du modèle.
export const applicationSchema = z.object({
  company_id: z.int().positive(),
  title: text,
  job_url: url,
  source: z.enum(SOURCES),
  contract: z.enum(CONTRACTS),
  remote: optional(z.enum(REMOTES)),
  stack: z
    .array(z.string().trim().toLowerCase().min(1).max(50))
    .max(50)
    .transform((stack) => [...new Set(stack)])
    .optional(),
  salary_min: salary,
  salary_max: salary,
  status: z.enum(STATUSES).optional(),
  applied_at: date,
  next_action_at: date,
  notes,
});

export const stepSchema = z.object({
  type: z.enum(STEP_TYPES),
  // local: true accepte la valeur d'un <input type="datetime-local"> (sans fuseau).
  scheduled_at: optional(z.iso.datetime({ offset: true, local: true })),
  outcome: z.enum(STEP_OUTCOMES).optional(),
  notes,
});

// Un filtre vide (?status=) vaut « pas de filtre ».
export const applicationQuerySchema = z.preprocess(
  (query) => Object.fromEntries(Object.entries(query).filter(([, value]) => value !== '')),
  z.object({
    status: z.enum(STATUSES).optional(),
    contract: z.enum(CONTRACTS).optional(),
    stack: z.string().trim().toLowerCase().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
);
