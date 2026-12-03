# Build stage: compile TypeScript to dist/. --ignore-scripts skips the package's own `prepare` hook so the build
# runs once, explicitly, after the sources are in place.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
RUN npm ci --ignore-scripts
COPY src ./src
RUN npm run build

# Runtime stage: production dependencies and the compiled output only. The server speaks MCP over stdio and reads
# SCRAPINGRABBIT_API_KEY from the environment; it never logs the key.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY --from=build /app/dist ./dist
USER node
ENTRYPOINT ["node", "dist/index.js"]
