# syntax=docker/dockerfile:1
FROM node:22-alpine AS build
WORKDIR /app
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci
COPY . .
# VITE_API_URL reste vide : nginx relaie /api, même origine, donc pas de CORS.
RUN npm run build

# Image nginx non root (uid 101), écoute sur 8080.
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime
COPY --link nginx.conf /etc/nginx/conf.d/default.conf
COPY --link --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
