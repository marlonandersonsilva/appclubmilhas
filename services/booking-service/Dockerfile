FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY services/booking-service/package*.json ./services/booking-service/
COPY shared ./shared

RUN npm ci

COPY services/booking-service ./services/booking-service

RUN cd services/booking-service && npm run build

FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init

COPY package*.json ./
COPY services/booking-service/package*.json ./services/booking-service/

RUN npm ci --only=production

COPY --from=builder /app/services/booking-service/dist ./dist
COPY --from=builder /app/services/booking-service/.env* ./

EXPOSE 3002

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3002/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
