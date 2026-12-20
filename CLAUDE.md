# Projet A : suivi de candidatures IT

> Nom de travail : **Candidatures IT** (à renommer).
> Ce fichier est la source de vérité du projet. Chaque agent le lit avant d'écrire du code.
> Astuce : place-le à la racine du dépôt sous le nom `CLAUDE.md` pour que chaque agent le charge automatiquement.

---

## 0. Avancement

- [x] **Phase 0** (Lead) : squelette, dépendances, `docker-compose` (db + base de test créée au démarrage), config Sequelize CLI (`src/config/database.cjs`, migrations en `.cjs` car le backend est en ESM).
- [x] Phase 1 : Back et Front
- [x] Phase 2 : QA et DevOps
- [x] Phase 3 : intégration (Lead). Reste : déployer.

Démarrage local : `docker compose up -d db`, puis `cp backend/.env.example backend/.env` (remplacer `JWT_SECRET`) et `npm run dev` dans `backend/` et `frontend/`.

---

## 1. Le produit en une phrase

Une application web où un développeur suit ses candidatures dans l'IT : offres, entreprises (ESN, startups, éditeurs…), stack demandée, étapes d'entretien (test technique, live coding…), relances. Il voit aussi des statistiques sur sa recherche.

### Ce qui la distingue d'un suivi de candidatures générique

- **Stack technique** de chaque offre, avec des statistiques sur les technologies les plus demandées.
- **Type d'entreprise** : ESN, client final, startup, éditeur, agence.
- **Contrat et télétravail** : CDI, CDD, alternance, stage, freelance / sur site, hybride, full remote.
- **Étapes d'entretien propres à l'IT** : RH, technique, live coding, test à la maison, manager, final.
- **Fourchette de salaire** pour comparer les offres.

---

## 2. Périmètre de la V1 (minimale et complète)

Règle Ponytail : on livre la plus petite version qui fait le cœur du travail, mais on la livre **finie** (tests, Docker, CI, déploiement).

### Dans la V1

1. Inscription, connexion, déconnexion (JWT).
2. CRUD des **entreprises** de l'utilisateur.
3. CRUD des **candidatures**, avec filtres par statut, stack et contrat.
4. CRUD des **étapes d'entretien** d'une candidature.
5. Une liste **« À relancer »** : candidatures dont `next_action_at` est aujourd'hui ou passée.
6. Un **tableau de bord** : nombre de candidatures par statut, taux de réponse, top 10 des technologies demandées.

### Hors V1 (noté, pas codé)

Contacts et recruteurs, import d'une offre depuis une URL, export CSV, notifications par e-mail, Kanban en glisser-déposer, connexion OAuth GitHub, TJM freelance, internationalisation. (Le thème sombre, d'abord hors V1, a été ajouté à la demande.)
Une idée ne passe en V2 qu'une fois la V1 déployée.

---

## 3. Stack technique

| Couche | Choix | Pourquoi |
|---|---|---|
| Runtime | Node 22 LTS, ESM (`"type": "module"`) | Version stable actuelle, un seul système de modules |
| API | Express 5 | Les promesses rejetées vont seules au handler d'erreurs, donc pas de `asyncHandler` |
| ORM | Sequelize v6 + `sequelize-cli` (migrations) | Imposé par le projet |
| Base de données | PostgreSQL 16 | Types `ARRAY` et `ENUM` natifs, gratuit chez la plupart des hébergeurs |
| Sécurité HTTP | `cors` + `helmet` | Origine autorisée réglée par `CORS_ORIGIN`, en-têtes de sécurité |
| Validation | Zod 4 | Une seule librairie, des schémas lisibles |
| Auth | `jsonwebtoken` + `bcrypt` | Standard, pas de service externe |
| Front | React 19 + Vite 8 + Axios + react-router | Imposé par le projet |
| Styles | CSS simple (un fichier par page si besoin) | Pas de librairie UI pour une V1 |
| Tests | Vitest + Supertest (back), Vitest + Testing Library (front) | Le même lanceur de tests des deux côtés |
| Infra | Docker Compose (db + api + front), GitHub Actions | Lancement en une commande, CI sur chaque push |

**Toutes les dépendances sont installées en phase 0.** Les agents ne modifient pas les `package.json` (cela évite les conflits entre agents parallèles). Un besoin de dépendance se signale au Lead.

---

## 4. Structure du dépôt

```
/
├── CLAUDE.md                 # ce fichier
├── docker-compose.yml
├── .github/workflows/ci.yml
├── backend/
│   ├── package.json
│   ├── .sequelizerc
│   ├── .env.example
│   ├── migrations/
│   ├── seeders/
│   ├── src/
│   │   ├── app.js            # app Express (testable sans ouvrir de port)
│   │   ├── server.js         # listen + sequelize.authenticate()
│   │   ├── config/database.cjs
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   └── middlewares/      # auth, validate, errorHandler
│   └── tests/
└── frontend/
    ├── package.json
    ├── vite.config.js        # proxy /api -> http://localhost:3000
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api/              # client.js + une fonction par endpoint
        ├── context/AuthContext.jsx
        ├── hooks/
        ├── components/
        └── pages/
```

---

## 5. Modèle de données

Toutes les tables ont `id` (entier auto-incrémenté), `created_at` et `updated_at`.
**Chaque ressource appartient à un utilisateur** : toute requête filtre sur `user_id`. Cette règle de sécurité ne doit jamais sauter.

### `users`
| Colonne | Type | Contraintes |
|---|---|---|
| email | STRING | unique, non nul, `isEmail` |
| password | STRING | non nul, hashé par bcrypt dans un hook, exclu par le `defaultScope` |
| name | STRING | non nul |

### `companies`
| Colonne | Type | Contraintes |
|---|---|---|
| user_id | FK → users | non nul, `ON DELETE CASCADE` |
| name | STRING | non nul, unique par utilisateur (`user_id`, `name`) |
| type | ENUM `esn`, `client_final`, `startup`, `editeur`, `agence`, `autre` | non nul |
| website | STRING | nullable, `isUrl` |
| notes | TEXT | nullable |

### `applications` (candidatures)
| Colonne | Type | Contraintes |
|---|---|---|
| user_id | FK → users | non nul, `CASCADE` |
| company_id | FK → companies | non nul, `CASCADE` |
| title | STRING | non nul (ex. « Développeur full-stack JS ») |
| job_url | STRING | nullable, `isUrl` |
| source | ENUM `linkedin`, `welcome_to_the_jungle`, `indeed`, `apec`, `cooptation`, `spontanee`, `autre` | non nul |
| contract | ENUM `cdi`, `cdd`, `alternance`, `stage`, `freelance` | non nul |
| remote | ENUM `sur_site`, `hybride`, `full_remote` | nullable |
| stack | ARRAY(STRING) | non nul, `[]` par défaut, valeurs en minuscules et sans espaces superflus |
| salary_min, salary_max | INTEGER (k€ brut annuel) | nullable, `min <= max` |
| status | ENUM `a_postuler`, `postulee`, `entretien`, `offre`, `acceptee`, `refusee`, `abandonnee` | non nul, `a_postuler` par défaut |
| applied_at | DATEONLY | nullable |
| next_action_at | DATEONLY | nullable (date de relance) |
| notes | TEXT | nullable |

> `stack` est un tableau PostgreSQL et non une table N-N `technologies`.
> `// shortcut: pas de référentiel de technologies, normalisation en minuscules seulement ; passer à une table si on veut de l'autocomplétion ou des alias (js/javascript).`

### `interview_steps` (étapes d'entretien)
| Colonne | Type | Contraintes |
|---|---|---|
| application_id | FK → applications | non nul, `CASCADE` |
| type | ENUM `rh`, `technique`, `live_coding`, `test_maison`, `manager`, `final` | non nul |
| scheduled_at | DATE (date et heure) | nullable |
| outcome | ENUM `a_venir`, `reussie`, `echouee` | non nul, `a_venir` par défaut |
| notes | TEXT | nullable |

### Associations
- `User.hasMany(Company)`, `User.hasMany(Application)`
- `Company.hasMany(Application, { as: 'applications' })`, `Application.belongsTo(Company, { as: 'company' })`
- `Application.hasMany(InterviewStep, { as: 'steps' })`, `InterviewStep.belongsTo(Application)`

---

## 6. Contrat d'API

Toutes les routes sont préfixées par `/api`. Toutes, sauf `/auth/*` et `/health`, exigent l'en-tête `Authorization: Bearer <token>`.
Format d'erreur unique : `{ "message": string, "details"?: [{ "field": string, "message": string }] }`.

| Méthode | Route | Corps / query | Réponse |
|---|---|---|---|
| GET | `/health` | — | 200 `{ status: "ok" }` |
| POST | `/auth/register` | `{ email, password (≥ 8), name }` | 201 `{ token, user }` · 409 si l'email existe |
| POST | `/auth/login` | `{ email, password }` | 200 `{ token, user }` · 401 |
| GET | `/auth/me` | — | 200 `user` |
| GET | `/companies` | — | 200 `Company[]` |
| POST | `/companies` | champs de `companies` | 201 · 409 si le nom existe déjà |
| GET / PATCH / DELETE | `/companies/:id` | — / partiel / — | 200 / 200 / 204 · 404 |
| GET | `/applications` | `?status=&contract=&stack=&page=1&limit=20` | 200 `{ items, total, page, limit }` (avec `company`) |
| POST | `/applications` | champs de `applications` | 201 |
| GET | `/applications/:id` | — | 200 (avec `company` et `steps`) · 404 |
| PATCH / DELETE | `/applications/:id` | partiel / — | 200 / 204 · 404 |
| GET | `/applications/to-follow-up` | — | 200 `Application[]` où `next_action_at <= aujourd'hui` et statut non terminal |
| POST | `/applications/:id/steps` | champs de `interview_steps` | 201 |
| PATCH / DELETE | `/steps/:id` | partiel / — | 200 / 204 · 404 |
| GET | `/stats` | — | 200 `{ byStatus: {statut: n}, responseRate: number, topStack: [{ name, count }] }` |

Règles :
- Accéder à la ressource d'un autre utilisateur renvoie **404**, pas 403 : on ne révèle pas son existence.
- `company_id` dans une candidature doit appartenir à l'utilisateur connecté, sinon 400.
- Taux de réponse = candidatures dont le statut est passé au-delà de `postulee` (entretien, offre, acceptée, refusée) / candidatures envoyées (tout sauf `a_postuler`). Sans candidature envoyée, il vaut 0.
- `/applications/to-follow-up` est déclarée **avant** `/applications/:id` dans le routeur.

**Ce contrat est figé pendant la phase 1.** Une modification passe par l'agent Lead, qui met à jour ce fichier.

---

## 7. Pages du front

| Route | Page | Contenu |
|---|---|---|
| `/login`, `/register` | Auth | Formulaires contrôlés, erreurs de l'API affichées sous les champs |
| `/` | Tableau de bord | Compteurs par statut, taux de réponse, top stack (barres en CSS), liste « À relancer » |
| `/applications` | Liste | Tableau filtrable (statut, contrat, stack), pagination |
| `/applications/new`, `/applications/:id/edit` | Formulaire | Un seul composant pour créer et éditer ; stack saisie en tags séparés par des virgules |
| `/applications/:id` | Détail | Infos de l'offre, étapes d'entretien (ajout, édition, suppression en ligne) |
| `/companies` | Entreprises | Liste et formulaire en ligne |

Toutes les routes sauf `/login` et `/register` sont protégées par un composant `<RequireAuth>`.
Chaque page qui charge des données affiche trois états : chargement, erreur, données. Les champs ont un `label`, les actions sont de vrais `<button>`.

> `// shortcut: token JWT dans localStorage (exposé en cas de XSS) ; passer à un cookie httpOnly avant tout usage réel avec de vraies données.`

---

## 8. Organisation en plusieurs agents

### Règles communes à tous les agents

1. **Charger la skill `ponytail` (niveau `full`)** avant d'écrire du code, plus la skill de sa stack :
   - backend → `express-sequelize-api`
   - frontend → `react-vite-axios`
2. Lire ce fichier en entier. Le **contrat d'API (§6)** et le **modèle de données (§5)** priment sur tout le reste.
3. **Ne modifier que son dossier.** Un besoin hors de son périmètre se signale au Lead dans le rapport, sans toucher au code des autres.
4. Pas de dépendance, d'abstraction ou de configuration non demandée par ce fichier.
5. Terminer par un **rapport** de 5 lignes maximum : ce qui est fait, ce qui a été ignoré ou non vérifié, les risques, et les écarts éventuels au contrat.

### Les agents et leur ordre

```
Phase 0 (séquentielle)  Lead : squelette du dépôt + docker-compose (db seule)
                              │
Phase 1 (en parallèle)  ┌─────┴─────┐
                        Back       Front
                        └─────┬─────┘
Phase 2 (en parallèle)  ┌─────┴─────┐
                        QA        DevOps
                        └─────┬─────┘
Phase 3 (séquentielle)  Lead : intégration, revue, README
```

| Agent | Phase | Dossiers à lui | Livrables | Terminé quand |
|---|---|---|---|---|
| **Lead** | 0 et 3 | racine, `CLAUDE.md`, `README.md` | Squelette des dossiers, `package.json` des deux côtés, `docker-compose.yml` (service `db`), `.gitignore`, `.env.example` ; en phase 3 : intégration, revue Ponytail des diffs, README | `docker compose up db` démarre ; en phase 3, le parcours complet marche en local |
| **Back** | 1 | `backend/` (sauf `tests/`) | Migrations (avec `up` et `down`), modèles, services, contrôleurs, routes, middlewares `auth` / `validate` / `errorHandler`, un seeder de démo | Chaque route du §6 répond comme prévu ; `db:migrate`, `db:migrate:undo:all` et `db:migrate` passent |
| **Front** | 1 | `frontend/` (sauf `src/**/*.test.jsx`) | Client Axios, fonctions d'API, `AuthContext`, `RequireAuth`, les pages du §7 | `npm run build` passe ; chaque page fonctionne contre l'API réelle |
| **QA** | 2 | `backend/tests/`, `frontend/src/**/*.test.jsx` | Tests Supertest par ressource (nominal, 404, validation, **isolation entre deux utilisateurs**), test unitaire du calcul de `/stats`, deux tests front (formulaire de connexion, formulaire de candidature) | `npm test` passe des deux côtés ; les bugs trouvés sont signalés, pas corrigés |
| **DevOps** | 2 | `Dockerfile`s, `docker-compose.yml` (services api et front), `.github/workflows/` | Dockerfiles multi-étapes avec utilisateur non root, compose complet, CI (install, lint si présent, tests avec un service Postgres, build) | `docker compose up` lance l'appli complète ; la CI est verte |

Le Front peut travailler pendant que le Back code : il s'appuie uniquement sur le contrat du §6. Les écarts constatés à l'intégration sont tranchés par le Lead.

### Modèle de prompt pour lancer un agent

```
Tu es l'agent <NOM> du projet décrit dans CLAUDE.md.
1. Charge la skill ponytail (full) et la skill <stack>.
2. Lis CLAUDE.md en entier ; le §6 (contrat d'API) et le §5 (modèle) font foi.
3. Ta mission : la ligne <NOM> du tableau §8, rien de plus.
4. Tu ne modifies que : <dossiers>.
5. Termine par le rapport de 5 lignes décrit au §8.
```

---

## 9. Conventions de code

- Code et noms de fichiers en anglais, commentaires et commits en français ou en anglais, mais de façon cohérente.
- Commits au format Conventional Commits : `feat(api): ...`, `fix(front): ...`, `test: ...`, `ci: ...`.
- Une branche par agent (`agent/back`, `agent/front`…), fusionnée par le Lead.
- Commentaire seulement pour le *pourquoi*. Tout raccourci assumé s'écrit `// shortcut: <la limite>, <quand l'améliorer>`.
- Jamais de secret dans le code. `.env` est ignoré par Git, `.env.example` reste à jour.
- Ne jamais couper : la validation des entrées, le filtrage par `user_id`, le hash des mots de passe, la gestion d'erreurs, l'accessibilité de base.

---

## 10. Définition de « terminé » pour la V1

- [x] `docker compose up` lance la base, l'API et le front ; un seeder fournit un compte de démo.
- [x] Toutes les routes du §6 sont implémentées et testées (nominal, 404, validation, isolation entre utilisateurs).
- [x] Toutes les pages du §7 fonctionnent, avec leurs états de chargement et d'erreur.
- [x] La CI GitHub Actions est verte sur `main`.
- [ ] L'application est déployée, avec une URL de démo et un compte de test dans le README.
- [x] Le README contient : capture d'écran, fonctionnalités, stack, lancement en local, choix d'architecture et raccourcis assumés (repris des commentaires `shortcut:`).
