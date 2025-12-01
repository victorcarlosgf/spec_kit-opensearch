FROM node:18-bullseye-slim AS builder
WORKDIR /app

# Install dependencies and build
COPY package.json ./
RUN npm install

COPY tsconfig.json ./
COPY src ./src
COPY contracts ./contracts
RUN npm run build

FROM node:18-bullseye-slim
WORKDIR /app
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/contracts ./contracts

# Install only production dependencies in the final image (no lockfile present)
RUN npm install --production

ENV NODE_ENV=production
EXPOSE 8000
CMD ["node", "dist/main.js"]