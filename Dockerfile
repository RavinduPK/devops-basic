# --- Stage 1: Install production dependencies ---
FROM node:20-alpine AS deps
WORKDIR /app

# Copy dependency manifests first to leverage Docker layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# --- Stage 2: Minimal production runtime image ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy production dependencies and application source only
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src

# Security (DevSecOps): Strip unused package managers (npm/yarn/corepack) to reduce
# attack surface & eliminate package-manager CVEs, then run as non-root user
RUN rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /opt/yarn* \
    && chown -R node:node /app
USER node

EXPOSE 3000

# Container health check using built-in BusyBox wget
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Run node directly (PID 1) so SIGTERM triggers graceful shutdown
CMD ["node", "src/server.js"]
