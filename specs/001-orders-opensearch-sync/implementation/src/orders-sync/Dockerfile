FROM node:18-bullseye-slim AS builder
WORKDIR /app

COPY package.json ./
RUN npm install

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:18-bullseye-slim
WORKDIR /app
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/dist ./dist

# Install only production dependencies in the final image (no lockfile present)
RUN npm install --production

ENV NODE_ENV=production
CMD ["node", "dist/index.js"]