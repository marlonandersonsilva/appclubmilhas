FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY services/agency-service/package*.json ./services/agency-service/
COPY shared ./shared

RUN npm ci

COPY services/agency-service ./services/agency-service

RUN cd services/agency-service && npm run build

FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init

COPY package*.json ./
COPY services/agency-service/package*.json ./services/agency-service/

RUN npm ci --only=production

COPY --from=builder /app/services/agency-service/dist ./dist
COPY --from=builder /app/services/agency-service/.env* ./

EXPOSE 3004

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3004/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
