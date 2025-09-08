# Use Node.js LTS as the base image
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm

# Copy package files
COPY ./apps/api/package.json ./

# Install dependencies
RUN pnpm install

# Copy source code and prisma files
COPY ./apps/api/ .

# Generate Prisma Client
RUN pnpm db:generate

# Build the application
RUN pnpm build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install pnpm globally in production
RUN npm install -g pnpm

# Copy built assets from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma


# TODO REMOVE LATER
COPY ./apps/api/.env .env

# Expose the port the app runs on
EXPOSE 8080

# Start the application
CMD ["pnpm", "start:prod"]
