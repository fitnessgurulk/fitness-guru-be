# Multi-stage build for optimized image size
# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for build)
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Copy template files (needed at runtime for PDF generation)
COPY --from=builder /app/lib/templates ./lib/templates

# Expose port (App Runner will use PORT env var)
EXPOSE 4000

# Start the application
CMD ["node", "dist/src/main"]

