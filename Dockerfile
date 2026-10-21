# ==============================================================================
# Stage 1: Build & Bundle the Frontend Application
# ==============================================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies deterministically using clean lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source code
COPY . .

# Optional Build Arguments for API endpoints
ARG VITE_API_BASE_URL
ARG VITE_WS_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_WS_URL=${VITE_WS_URL}

# Build optimized production bundle
RUN npm run build

# ==============================================================================
# Stage 2: Hardened, Unprivileged Nginx Production Server
# ==============================================================================
FROM nginxinc/nginx-unprivileged:1.27-alpine

LABEL maintainer="RailConnect DevOps <devops@railconnect.internal>"
LABEL description="RailConnect UI Production Container"

# Copy custom Nginx configuration and security headers
COPY --chown=nginx:nginx security-headers.conf /etc/nginx/security-headers.conf
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

# Copy production static bundle from builder stage
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Expose unprivileged non-root HTTP port
EXPOSE 8080

# Health check probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:8080/healthz || exit 1

# Start Nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
