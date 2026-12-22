FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
# The Vite/TypeScript build needs devDependencies, including in production builds.
RUN npm ci --include=dev
COPY . .
RUN npm run build
FROM nginx:1.28-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# The official Nginx entrypoint renders this template at container startup.
# Compose defaults to backend:3000; separate Coolify Applications can set a network alias.
ENV BACKEND_UPSTREAM=http://backend:3000
ENV NGINX_ENVSUBST_FILTER=^BACKEND_UPSTREAM$
COPY nginx.conf /etc/nginx/templates/default.conf.template
EXPOSE 80
