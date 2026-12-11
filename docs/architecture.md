# Architecture

## System Overview

TaskFlow is a two-tier web application built to demonstrate a production-grade CI/CD pipeline with integrated DevSecOps practices.

```
┌─────────────────────────────────────────────────────────┐
│                     GitHub Actions                       │
│  ┌──────────┐  ┌───────────┐  ┌────────────────────┐   │
│  │ CI: Test  │→ │ CI: Build │→ │ CI: Security Scan  │   │
│  │ + Lint    │  │ Docker    │  │ Trivy + SonarQube  │   │
│  └──────────┘  └───────────┘  └────────────────────┘   │
│                                        │                 │
│                              ┌─────────▼──────────┐     │
│                              │ CD: Push to GHCR   │     │
│                              └─────────┬──────────┘     │
│                     ┌──────────────────┼────────────┐   │
│               ┌─────▼─────┐    ┌───────▼────────┐      │
│               │  Staging   │    │  Production    │      │
│               │  (auto)    │    │  (tag-based)   │      │
│               └───────────┘    └────────────────┘      │
└─────────────────────────────────────────────────────────┘

┌──────────────────── Docker Compose ─────────────────────┐
│                                                          │
│  ┌──────────┐    ┌───────────┐    ┌────────────────┐    │
│  │ Nginx    │───→│ Flask API │───→│ PostgreSQL 16  │    │
│  │ (React)  │    │ (Gunicorn)│    │                │    │
│  │ :80      │    │ :5000     │    │ :5432          │    │
│  └──────────┘    └───────────┘    └────────────────┘    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

## Components

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Frontend | React 19 + Vite | SPA served via Nginx |
| Backend | Flask + Gunicorn | REST API |
| Database | PostgreSQL 16 | Persistent storage |
| Reverse Proxy | Nginx | Serves frontend, proxies `/api` to backend |
| Containerization | Docker + Compose | Local dev and production parity |
| CI/CD | GitHub Actions | Automated build, test, scan, deploy |
| Image Registry | GitHub Container Registry | Docker image storage |
| SAST | SonarQube | Static code analysis |
| Container Scan | Trivy | Image vulnerability scanning |
| DAST | OWASP ZAP | Dynamic application security testing |
| Dependency Scan | pip-audit + npm audit | Known vulnerability detection |

## Security Pipeline (Shift-Left)

```
Code Push → Unit Tests → SAST (SonarQube) → Docker Build → Trivy Scan → DAST (ZAP) → Deploy
     │          │              │                  │              │            │
     ▼          ▼              ▼                  ▼              ▼            ▼
   Fail early  Coverage     Quality gate    Vuln-free image  No CRITICAL   Baseline
   on errors   report       enforced        or fail build    findings      clean
```

## Deployment Strategy

- **Staging**: Auto-deploys on every push to `main`
- **Production**: Deploys only on version tags (`v1.0.0`)
- **Rollback**: Redeploy previous tag — images are immutable in GHCR

## Trade-offs & Decisions

| Decision | Why | Alternative Considered |
|----------|-----|----------------------|
| Gunicorn over Flask dev server | Production-grade WSGI, multi-worker | uWSGI — heavier, Gunicorn is simpler |
| PostgreSQL over SQLite | Realistic production database | SQLite — not suitable for concurrent writes |
| GHCR over Docker Hub | Free for public repos, integrated with GitHub | ECR — requires AWS account |
| Multi-stage Dockerfile | Smaller images, no build tools in production | Single-stage — larger attack surface |
| Non-root container user | Principle of least privilege | Root — security risk |
