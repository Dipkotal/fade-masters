FROM node:22-alpine

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    TRUST_PROXY=1 \
    COOKIE_SECURE=1 \
    DB_PATH=/data/fade-masters.sqlite

WORKDIR /app

COPY package.json server.js index.html manifest.webmanifest sw.js ./
COPY css ./css
COPY js ./js
COPY scripts ./scripts
COPY assets ./assets

RUN mkdir -p /data/uploads && chown -R node:node /app /data

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["sh", "-c", "node scripts/cloud-sync.js pull && node server.js"]
