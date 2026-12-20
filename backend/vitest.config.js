import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Sans backend/.env (CI), register/login ont besoin d'un secret ; NODE_ENV=test vise candidatures_test.
    env: { NODE_ENV: 'test', JWT_SECRET: 'secret-de-test-uniquement' },
    // Les fichiers partagent la même base : en parallèle, les TRUNCATE se marcheraient dessus.
    fileParallelism: false,
  },
});
