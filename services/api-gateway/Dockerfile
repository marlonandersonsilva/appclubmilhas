FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY services/api-gateway/package*.json ./services/api-gateway/
COPY shared ./shared

RUN npm ci

COPY services/api-gateway ./services/api-gateway

RUN cd services/api-gateway && npm run build

FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init

COPY package*.json ./
COPY services/api-gateway/package*.json ./services/api-gateway/

RUN npm ci --only=production

COPY --from=builder /app/services/api-gateway/dist ./dist
COPY --from=builder /app/services/api-gateway/.env* ./

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
