FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY services/miles-service/package*.json ./services/miles-service/
COPY shared ./shared

RUN npm ci

COPY services/miles-service ./services/miles-service

RUN cd services/miles-service && npm run build

# Production image
FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init

COPY package*.json ./
COPY services/miles-service/package*.json ./services/miles-service/

RUN npm ci --only=production

COPY --from=builder /app/services/miles-service/dist ./dist
COPY --from=builder /app/services/miles-service/.env* ./

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
