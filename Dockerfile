# Builds the app, then serves the static files with nginx.
FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./

# Exactly the versions from package-lock.json.
# --legacy-peer-deps: @vitejs/plugin-basic-ssl declares an older vite than
# the one in use; this is how the lock file was made.
RUN npm ci --legacy-peer-deps

COPY . .

# Uses public/config/production.json: check it before building.
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
