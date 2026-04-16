# ── Stage 1: Build ──────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ── Stage 2: Serve with lightweight static server ─
FROM node:20-alpine AS production

WORKDIR /app

# Install a minimal static file server
RUN npm install -g serve@14

# Copy built assets only
COPY --from=build /app/dist ./dist

# Cloud Run uses PORT env variable (default 8080)
ENV PORT=8080
EXPOSE 8080

# Serve the static build on PORT
CMD ["sh", "-c", "serve -s dist -l $PORT"]
