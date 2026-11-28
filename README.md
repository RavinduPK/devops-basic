# DevOps Basic — CI/CD & Docker Learning Project

A minimal Node.js + Express + Redis project demonstrating end-to-end DevOps concepts:

- **Version Control & Git Flow** (`main` + feature branches + PRs)
- **12-Factor App Config & Health Checks**
- **Shift-Left Testing & Linting** (ESLint, Jest, Supertest)
- **Containerization** (Multi-stage `Dockerfile`, non-root user, `.dockerignore`)
- **Multi-Container Orchestration** (`docker-compose.yml` with Redis & persistent volume)
- **CI/CD & DevSecOps** (GitHub Actions: lint, test, `npm audit`, Trivy scan, GHCR push)
