# syntax=docker/dockerfile:1
FROM node:22-alpine AS deps
WORKDIR /app
# shortcut: devDependencies incluses car sequelize-cli (migrations au démarrage) y figure ;
# passer à `npm ci --omit=dev` quand le Lead l'aura déplacé dans dependencies.
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --link --from=deps /app/node_modules ./node_modules
COPY --link . .
# Utilisateur non root fourni par l'image officielle (uid 1000).
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
