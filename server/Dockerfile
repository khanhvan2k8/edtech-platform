# Deploy to Vercel
# This is a high-performance build file for Server (Backend) optimization
# Actually, for Vercel Backend deploy we usually use vercel.json, 
# but if deploying to Render/Fly via Docker, this is critical.

# Stage 1: Builder
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci
COPY . .
RUN npm run build
RUN npx prisma generate

# Stage 2: Runner
FROM node:18-alpine
WORKDIR /app
ENV NODE_ENV=production

# Install only production deps for lighter image
COPY package*.json ./
RUN npm ci --only=production

# Copy built artifacts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Environment variables should be injected at runtime
EXPOSE 5000

# Start command
CMD ["npm", "start"]
