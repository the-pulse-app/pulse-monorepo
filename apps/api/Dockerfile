# Use Node.js LTS as the base image
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# pnpm not needed - using npm

# Copy package files
COPY ./apps/api/package.json ./

# Copy prisma directory first (needed for generate step)
COPY ./apps/api/prisma ./prisma

# Install dependencies
RUN npm install

# Copy remaining source code
COPY ./apps/api/ .

# Generate Prisma Client
RUN npm run db:generate

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# pnpm not needed - using npm

# Copy built assets from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

# Expose the port the app runs on
EXPOSE 8080

# Start the application
CMD ["npm", "run", "start:prod"]
