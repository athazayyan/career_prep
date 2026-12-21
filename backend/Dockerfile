FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci
COPY . .
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npm run build
EXPOSE 3000
ENV NODE_ENV=production HOST=0.0.0.0
USER node
CMD ["sh", "-c", "npm run db:deploy && npm run db:seed:prod && npm start"]
