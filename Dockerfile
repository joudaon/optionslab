# syntax=docker/dockerfile:1

# --- Build stage: install dependencies and compile the app ---
FROM node:22-alpine AS build

WORKDIR /app

# Install dependencies from the lockfile for reproducible builds.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Copy the source and produce the static bundle.
COPY . .
RUN npm run build

# --- Runtime stage: nginx serves the static application and proxies the API ---
FROM nginx:1.27-alpine-slim AS runtime

# SPA-friendly nginx configuration with caching for hashed assets.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy only the build output from the builder stage.
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
