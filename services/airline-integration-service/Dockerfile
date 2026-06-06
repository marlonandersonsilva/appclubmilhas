FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY services/airline-integration-service/package*.json ./services/airline-integration-service/
COPY shared ./shared

RUN npm ci

COPY services/airline-integration-service ./services/airline-integration-service

RUN cd services/airline-integration-service && npm run build

FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init

COPY package*.json ./
COPY services/airline-integration-service/package*.json ./services/airline-integration-service/

RUN npm ci --only=production

COPY --from=builder /app/services/airline-integration-service/dist ./dist
COPY --from=builder /app/services/airline-integration-service/.env* ./

EXPOSE 3003

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3003/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
