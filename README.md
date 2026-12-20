# Candidatures IT

Application web pour suivre ses candidatures dans l'IT : offres, entreprises, stack demandée, étapes d'entretien, relances et statistiques.

![Tableau de bord](docs/screenshot.jpg)

## Fonctionnalités

- Inscription, connexion, déconnexion (JWT).
- Entreprises : ESN, client final, startup, éditeur, agence.
- Candidatures : contrat, télétravail, stack, fourchette de salaire, statut ; filtres par statut, contrat et technologie, pagination.
- Étapes d'entretien : RH, technique, live coding, test à la maison, manager, final.
- Liste « À relancer » : candidatures dont la date de relance est aujourd'hui ou passée.
- Tableau de bord : candidatures par statut, taux de réponse, top 10 des technologies demandées.

## Stack

Node 22, Express 5, Sequelize 6 et PostgreSQL 16, validation Zod, auth `jsonwebtoken` + `bcrypt` · React 19, Vite, Axios, react-router · Vitest, Supertest, Testing Library · Docker Compose, GitHub Actions.

## Lancement

### Tout en Docker

```bash
docker compose up --build
```

- Front : http://localhost:8080
- API : http://localhost:3000/api/health
- Compte de démo : `demo@example.com` / `demo1234` (recréé à chaque démarrage de l'API, ses données de démo aussi).

Définir `JWT_SECRET` dans l'environnement pour tout usage autre que local : la valeur par défaut du compose est publique.

### En développement

```bash
docker compose up -d db
cd backend
cp .env.example .env          # puis remplacer JWT_SECRET
npm ci
npm run db:migrate && npm run db:seed
npm run dev                   # http://localhost:3000

cd ../frontend
npm ci
npm run dev                   # http://localhost:5173, /api est proxifié vers le backend
```

### Tests

```bash
cd backend
NODE_ENV=test npm run db:migrate   # base candidatures_test, créée par le conteneur db
npm test

cd ../frontend
npm test
```

## Choix d'architecture

- **Contrat d'abord** : `CLAUDE.md` fixe le modèle de données et le contrat d'API ; back et front ont été écrits en parallèle à partir de ce contrat.
- **Back en couches** : routes → middlewares (`auth`, `validate`, `errorHandler`) → contrôleurs → services → modèles. `app.js` est séparé de `server.js` pour tester sans ouvrir de port.
- **Isolation par utilisateur** : toute requête filtre sur `user_id` ; la ressource d'un autre utilisateur répond 404, pas 403.
- **Un seul format d'erreur** : `{ message, details?: [{ field, message }] }`, affiché sous les champs par le front.
- **`stack` en tableau PostgreSQL** plutôt qu'une table de technologies.
- **En Docker, nginx sert le front et proxifie `/api`** : une seule origine, pas de CORS.

## Raccourcis assumés

| Raccourci | Quand l'améliorer |
|---|---|
| Token JWT dans `localStorage` (exposé en cas de XSS) | Cookie httpOnly avant tout usage avec de vraies données |
| Pas de limite de tentatives de connexion | Rate limit avant une mise en ligne publique |
| Pas de référentiel de technologies, normalisation en minuscules seulement | Table dédiée pour l'autocomplétion ou les alias (js/javascript) |
| `/stats` agrège en mémoire | SQL (`GROUP BY`, `unnest`) au-delà de quelques milliers de candidatures |
| L'image de l'API embarque les devDependencies (`sequelize-cli` y figure) | Déplacer `sequelize-cli` en dépendance pour `npm ci --omit=dev` |

## Démo en ligne

Pas encore déployée.
