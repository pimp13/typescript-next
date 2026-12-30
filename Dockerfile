
# syntax=docker/dockerfile:1

# --------------------------------------------------
# Base
# --------------------------------------------------
  FROM node:22-alpine AS base

  ENV PNPM_HOME="/pnpm"
  ENV PATH="$PNPM_HOME:$PATH"
  
  RUN corepack enable
  
  
  # --------------------------------------------------
  # Dependencies
  # --------------------------------------------------
  FROM base AS deps
  
  WORKDIR /app
  
  COPY package.json pnpm-lock.yaml ./
  
  RUN pnpm install --frozen-lockfile
  
  
  # --------------------------------------------------
  # Development
  # --------------------------------------------------
  FROM deps AS development
  
  WORKDIR /app
  
  ENV NODE_ENV=development
  ENV NEXT_TELEMETRY_DISABLED=1
  
  COPY . .
  
  EXPOSE 3000
  
  CMD ["pnpm", "dev", "--hostname", "0.0.0.0"]
  
  
  # --------------------------------------------------
  # Build
  # --------------------------------------------------
  FROM deps AS builder
  
  WORKDIR /app
  
  ARG NEXT_PUBLIC_SUPER_ADMIN_EMAIL
  ARG NEXT_PUBLIC_API_URL
  ARG NEXT_PUBLIC_GO_API_URL
  ARG NEXT_PUBLIC_GO_ORIGIN
  ARG NEXT_PUBLIC_SSO_IDP_URL
  
  ENV NEXT_PUBLIC_SUPER_ADMIN_EMAIL=$NEXT_PUBLIC_SUPER_ADMIN_EMAIL
  ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
  ENV NEXT_PUBLIC_GO_API_URL=$NEXT_PUBLIC_GO_API_URL
  ENV NEXT_PUBLIC_GO_ORIGIN=$NEXT_PUBLIC_GO_ORIGIN
  ENV NEXT_PUBLIC_SSO_IDP_URL=$NEXT_PUBLIC_SSO_IDP_URL
  
  ENV NODE_ENV=production
  ENV NEXT_TELEMETRY_DISABLED=1
  
  COPY . .
  
  RUN pnpm build
  
  
  # --------------------------------------------------
  # Production
  # --------------------------------------------------
  FROM base AS production
  
  WORKDIR /app
  
  ENV NODE_ENV=production
  ENV NEXT_TELEMETRY_DISABLED=1
  ENV PORT=3000
  ENV HOSTNAME="0.0.0.0"
  
  RUN addgroup --system --gid 1001 nodejs \
      && adduser --system --uid 1001 nextjs
  
  COPY --from=builder /app/public ./public
  
  COPY --from=builder --chown=nextjs:nodejs \
      /app/.next/standalone ./
  
  COPY --from=builder --chown=nextjs:nodejs \
      /app/.next/static ./.next/static
  
  USER nextjs
  
  EXPOSE 3000
  
  CMD ["node", "server.js"]
  