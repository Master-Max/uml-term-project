# Stage 1: install dependencies (native build tools needed for better-sqlite3)
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache python3 make g++ openssl
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Stage 2: generate the Prisma client and build the Next.js app
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && yarn build

# Stage 3: small runtime image
FROM node:22-alpine AS runner
WORKDIR /app
ARG APP_VERSION=dev
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL=file:/app/data/app.db \
    APP_VERSION=$APP_VERSION
# The app runs with plain node, so remove the npm/yarn CLIs that ship in the base
# image. The image scan (run #6) found 31 high/critical issues, all inside the
# bundled npm CLI, none in the app's own packages.
# apk upgrade pulls in Alpine security fixes released after the base image was
# built. Jenkins build #3 (Dec 18) failed the image scan on a busybox fix
# (CVE-2026-124747, fixed in 1.38.0-r12) that the base image did not have yet.
RUN apk upgrade --no-cache && apk add --no-cache openssl && mkdir -p /app/data && \
    rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
           /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
# Apply any pending database migrations, then start the server
CMD ["sh", "-c", "node node_modules/prisma/build/index.js migrate deploy && node server.js"]
