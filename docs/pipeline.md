# Pipeline Documentation

## CI Pipeline (`ci.yml`)

Triggered on: Pull requests and pushes to `main`.

### Stages

1. **Backend Tests** — Python 3.12, pytest with coverage, uploads XML report
2. **Frontend Build** — Node 22, npm ci + build, verifies the app compiles
3. **SonarQube Analysis** — Runs on PRs only, uses coverage from step 1
4. **Docker Build + Trivy Scan** — Builds both images in parallel (matrix strategy), scans for CRITICAL/HIGH vulnerabilities, uploads SARIF to GitHub Security tab

### Failure Scenarios

| Failure | What Happens | How to Fix |
|---------|-------------|-----------|
| Test failure | PR blocked, no merge | Fix failing tests |
| Trivy CRITICAL | Build fails | Update base image or pin fixed package |
| SonarQube gate | Warning on PR | Address code smells / coverage gaps |

## CD Pipeline (`cd.yml`)

Triggered on: Push to `main` (staging) or version tag (production).

### Stages

1. **Build & Push** — Multi-platform Docker build, pushes to GHCR with SHA and semantic version tags
2. **Deploy Staging** — SSH into staging server, pulls new images, rolling restart
3. **Deploy Production** — Same as staging but only on `v*` tags, requires environment approval

### Deployment Flow

```
git push main     → CI passes → Images pushed → Auto-deploy staging
git tag v1.2.0    → CI passes → Images pushed → Manual approval → Deploy production
```

## Security Pipeline (`security.yml`)

Triggered on: Weekly schedule (Monday 6 AM UTC) + manual dispatch.

### Scans

1. **Trivy Weekly** — Scans latest deployed images for new CVEs discovered since last build
2. **OWASP ZAP** — Spins up the full stack locally, runs baseline DAST scan
3. **Dependency Audit** — pip-audit for Python, npm audit for Node.js

## GitHub Secrets Required

Configure the staging deployment secrets in the repository's `staging` environment
(Settings → Environments → staging). The deployment job checks that all three are
present before attempting SSH.

| Secret | Used In | Description |
|--------|---------|-------------|
| `SONAR_TOKEN` | CI | SonarQube authentication |
| `SONAR_HOST_URL` | CI | SonarQube server URL |
| `STAGING_HOST` | CD | Staging server IP/hostname |
| `STAGING_USER` | CD | SSH user for staging |
| `STAGING_SSH_KEY` | CD | SSH private key for staging |
| `PROD_HOST` | CD | Production server IP/hostname |
| `PROD_USER` | CD | SSH user for production |
| `PROD_SSH_KEY` | CD | SSH private key for production |

## Running Locally

```bash
# Start the full stack
docker compose up --build

# Access the app
open http://localhost

# Run backend tests
cd backend && pytest -v

# Tear down
docker compose down -v
```
