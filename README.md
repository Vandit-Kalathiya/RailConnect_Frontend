# RailConnect frontend

React and Vite application for passenger journeys and authorized railway operations.

## Development

```sh
npm install
npm run dev
npm run build
npm test
npm run lint
```

Configure the API gateway and WebSocket endpoints using `.env.example`. Authenticated workflows require the corresponding backend services. Never commit real credentials or substitute fake payment success for unavailable services.

## Code organization

Pages and domain components live in `src/features`. Shared controls live in `src/components/ui`; passenger and operations shells have separate navigation. Routes load pages on demand. API adapters and shared state remain in `src/services` and `src/context`.

Read [UI conventions](docs/UI_GUIDE.md) before adding interface components. See [verification and release notes](docs/UI_REFACTOR_REVIEW.md) for the redesign scope, checks and remaining production work.

## Production CI/CD & Docker Pipeline

The repository features a multi-stage, production-grade CI pipeline executed via GitHub Actions (`.github/workflows/ci.yml`):

### 1. Verification & Quality Gates
- **Lockfile Integrity**: `npm ci` verifies strict dependency immutability.
- **Code Linting & Style**: `npm run lint` enforces clean code without runtime errors.
- **Automated Tests**: `npm run test` executes all unit and feature tests.
- **Production Bundle**: `npm run build` verifies tree-shaking and asset bundling.

### 2. Security & Vulnerability Scanning
- **SCA Dependency Audit**: `npm run audit` fails on high or critical vulnerabilities.
- **Secret Scanning**: Gitleaks detects leaked credentials or private tokens.
- **SAST Code Scanning**: GitHub CodeQL scans JavaScript and React code for security risks.
- **Container Image CVE Scan**: Aqua Security Trivy scans the Docker container image and generates SARIF security reports.

### 3. Production Docker Containerization
- **Hardened Multi-Stage Build**: Node 22 Alpine builder creates an optimized bundle; an unprivileged Nginx runner (`nginxinc/nginx-unprivileged:1.27-alpine`) serves assets as non-root user `nginx` (UID 101).
- **SPA Client-Side Routing**: Fallback to `/index.html` with zero-cache headers.
- **Security Headers**: HSTS, CSP, X-Frame-Options (`SAMEORIGIN`), X-Content-Type-Options (`nosniff`), and Referrer-Policy.
- **Performance**: High-efficiency Gzip compression and 1-year immutable caching on versioned `/assets/`.

### 4. End-to-End Container Runtime Smoke Tests
- Run locally or in CI:
```sh
# Build container image
docker build -t railconnect-frontend:latest .

# Run container in background on port 8080
docker run -d --name railconnect-ui -p 8080:8080 railconnect-frontend:latest

# Execute end-to-end container validation
node scripts/smoke-test-container.js
```
The test verifies the live `/healthz` endpoint, security headers, index mount point, SPA routing fallback on `/search`, `/trips`, `/login`, and asset caching.

