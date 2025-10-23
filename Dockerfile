# Simple production container for localink
FROM node:20-alpine

# Install build tools (if native deps ever needed)
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Install dependencies first (cache-friendly)
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the source
COPY . .

# Build production assets
ENV NODE_ENV=production
RUN npm run build

# Runtime configuration
ENV HOST=0.0.0.0 \
    PORT=4001 \
    NODE_ENV=production

EXPOSE 4001

# Start production-like server programmatically
CMD ["node", "scripts/start-built.mjs"]