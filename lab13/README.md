# ShopNest — Lab 13 (Docker Deployment & Complete CI/CD Pipeline)

Lab 13 containerizes the **Lab 12 ShopNest E-Commerce Store** (React 18 + Vite + NestJS + PostgreSQL) using multi-stage Docker images, Nginx reverse-proxying, Docker Compose orchestration, and a 5-stage GitHub Actions CI/CD pipeline.

---

## Container & CI/CD Architecture

### Docker Multi-Container Topology (`docker-compose.yml`)

```mermaid
flowchart LR
    Client["Browser (http://localhost:8080)"] --> Frontend["frontend (nginx:1.27-alpine)\nPort 8080 -> 80"]
    Frontend -- "/api/* reverse proxy" --> Backend["backend (node:20-alpine)\nNestJS API :3000"]
    Backend -- "TypeORM + pg" --> Postgres["postgres (postgres:16-alpine)\nPort 5432 + pgdata volume"]
```

### GitHub Actions CI/CD Pipeline (`.github/workflows/lab13-ci-cd.yml`)

```mermaid
flowchart LR
    Push["Push / PR to main\n(lab13/**)"] --> B["1A. Backend CI\ntsc + nest build"]
    Push --> F["1B. Frontend CI\nvite build"]
    B --> Int["2. Integration Test\nNestJS + postgres:16-alpine\n/api/health + auth + products"]
    F --> Int
    Int --> Docker["3. Docker Build & Push\nMulti-stage images to GHCR"]
    Docker --> Scan["4. Trivy Security Scan\nCRITICAL / HIGH CVEs"]
    Scan --> Deploy["5. Production Deploy\nSSH + docker compose pull/up"]
```

---

## Files Added for Docker & CI/CD

| File | Purpose |
| --- | --- |
| `lab13/backend/Dockerfile` | Multi-stage Node 20 Alpine build (`nest build` -> slim non-root production runtime with `/api/health` `HEALTHCHECK`) |
| `lab13/frontend/Dockerfile` | Multi-stage build (`vite build --outDir dist` -> `nginx:1.27-alpine` with `HEALTHCHECK`) |
| `lab13/frontend/nginx.conf` | Serves React SPA (`try_files` fallback), enables gzip, and reverse-proxies `/api/` to `backend:3000` |
| `lab13/Dockerfile` | Optional single-container full-stack image (serves React static build from NestJS on port `3000`) |
| `lab13/docker-compose.yml` | Orchestrates `postgres`, `backend`, and `frontend` with healthchecks, bridge network, and persistent `pgdata` volume |
| `lab13/.env.example` | Environment template for PostgreSQL, Neon override, `JWT_SECRET`, and `FRONTEND_ORIGIN` |
| `.github/workflows/lab13-ci-cd.yml` | Complete 5-stage GitHub Actions CI/CD pipeline (also mirrored in `lab13/.github/workflows/ci-cd.yml`) |

---

## Quick Start with Docker

### 1. Configure Environment
```bash
cd lab13
cp .env.example .env
```
*(Optional: set `DATABASE_URL` in `.env` to your Neon PostgreSQL connection string if you want to use Neon instead of the local `postgres` container. `AppModule` automatically enables SSL for `sslmode=require` or `neon.tech` URLs.)*

### 2. Build & Start All Containers
```bash
docker compose up -d --build
```
- **Storefront (Nginx + React)**: http://localhost:8080/
- **NestJS API**: http://localhost:3000/api
- **PostgreSQL Health**: http://localhost:8080/api/health

### 3. View Logs & Stop
```bash
docker compose logs -f
docker compose down
```

### 4. Single-Container Build (Optional PaaS Deployment)
```bash
docker build -t shopnest-fullstack:lab13 .
docker run -p 3000:3000 --env-file .env shopnest-fullstack:lab13
```

---

## CI/CD Pipeline Setup (GitHub Actions)

The workflow triggers automatically on pushes/PRs affecting `lab13/**` or manually via `workflow_dispatch`.

- **Registry Authentication**: Uses built-in `secrets.GITHUB_TOKEN` to push `ghcr.io/<owner>/shopnest-backend` and `ghcr.io/<owner>/shopnest-frontend`.
- **Automated Production Rollout**: Add the following repository secrets in GitHub (`Settings -> Secrets and variables -> Actions`) for the `production` environment:
  - `DEPLOY_HOST` — Server IP or hostname
  - `DEPLOY_USER` — SSH username
  - `DEPLOY_SSH_KEY` — Private SSH key
