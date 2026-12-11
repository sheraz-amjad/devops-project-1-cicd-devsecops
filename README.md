# TaskFlow — CI/CD Pipeline with DevSecOps

A production-grade CI/CD pipeline demonstrating DevSecOps best practices. Built with a two-tier web application (Flask + React) deployed via Docker with automated security scanning at every stage.

## Architecture

```
GitHub Push → Tests → SAST → Docker Build → Trivy Scan → DAST → Deploy
```

```
┌────────────┐     ┌────────────┐     ┌────────────────┐
│   Nginx    │────→│  Flask API │────→│  PostgreSQL 16 │
│  (React)   │     │ (Gunicorn) │     │                │
│   :80      │     │   :5000    │     │   :5432        │
└────────────┘     └────────────┘     └────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Nginx |
| Backend | Python 3.12, Flask, Gunicorn |
| Database | PostgreSQL 16 |
| Containers | Docker, Docker Compose |
| CI/CD | GitHub Actions (3 workflows) |
| Registry | GitHub Container Registry |
| SAST | SonarQube |
| Container Scanning | Trivy |
| DAST | OWASP ZAP |
| Dependency Audit | pip-audit, npm audit |

## Quick Start

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/devops-project-1-cicd-devsecops.git
cd devops-project-1-cicd-devsecops

# Start everything
docker compose up --build

# App is at http://localhost
# API is at http://localhost:5000/api/health
```

## Project Structure

```
├── .github/workflows/
│   ├── ci.yml              # Build, test, scan on every PR
│   ├── cd.yml              # Push images + deploy on merge/tag
│   └── security.yml        # Weekly Trivy + ZAP + dependency audit
├── backend/
│   ├── app.py              # Flask REST API
│   ├── models.py           # SQLAlchemy models
│   ├── config.py           # Environment-based config
│   ├── Dockerfile          # Multi-stage, non-root, healthcheck
│   └── tests/              # pytest suite with coverage
├── frontend/
│   ├── src/                # React SPA
│   ├── nginx.conf          # Reverse proxy config
│   └── Dockerfile          # Multi-stage build
├── security/
│   ├── trivy-config.yaml   # Vulnerability scan policy
│   ├── sonar-project.properties
│   └── zap-rules.tsv       # DAST scan rules
├── infra/
│   └── deploy.sh           # SSH deployment script
├── docs/
│   ├── architecture.md     # System design + trade-offs
│   └── pipeline.md         # Pipeline documentation
├── docker-compose.yml      # Local development
└── docker-compose.prod.yml # Production (env-based config)
```

## CI/CD Pipelines

### CI — On every PR
1. **Backend tests** — pytest + coverage report
2. **Frontend build** — Vite production build
3. **SonarQube** — Static analysis + quality gate
4. **Docker build + Trivy** — Build images, scan for CVEs (CRITICAL/HIGH fail the build)

### CD — On merge to main / version tag
1. **Build & push** — Multi-tag images to GHCR
2. **Deploy staging** — Auto-deploy on `main` push
3. **Deploy production** — Deploy on `v*` tag with environment approval

### Security — Weekly + manual
1. **Trivy** — Rescan deployed images for newly disclosed CVEs
2. **OWASP ZAP** — Dynamic scan against running application
3. **Dependency audit** — pip-audit + npm audit

## Security Practices

- **Shift-left scanning** — vulnerabilities caught before merge
- **Non-root containers** — principle of least privilege
- **Multi-stage builds** — no build tools in production images
- **Health checks** — Docker-native health monitoring
- **SARIF integration** — scan results in GitHub Security tab
- **Immutable tags** — SHA-tagged images for exact rollback

## Running Tests

```bash
cd backend
pip install -r requirements.txt
pytest -v --cov=. --cov-report=term
```

## Deployment

Staging auto-deploys on merge to `main`. Production deploys on version tags:

```bash
git tag v1.0.0
git push origin v1.0.0
```

See [docs/pipeline.md](docs/pipeline.md) for required GitHub Secrets and full pipeline details.

## Trade-offs

See [docs/architecture.md](docs/architecture.md) for detailed decision rationale.

## License

MIT
