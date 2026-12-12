FROM node:24-bookworm-slim AS base

WORKDIR /app

# Install dependencies
FROM base AS dependencies

COPY package.json package-lock.json ./

RUN npm ci

# Build application
FROM base AS builder

ENV NEXT_TELEMETRY_DISABLED=1
ENV FINORA_STANDALONE=true

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production runtime
FROM base AS runner

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder --chown=node:node /app/public ./public

COPY --from=builder --chown=node:node /app/.next/standalone ./

COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node

EXPOSE 3000

CMD ["node", "server.js"]