# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Frontend Host | Static SPA hosting | Static files | CDN-backed static | dev |
| API Service | FastAPI container | Python/Uvicorn | Horizontal | dev |
| Database | PostgreSQL | Managed PostgreSQL | Vertical with read replicas optional | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://p6abfff81ddfe.d3j61xaup4zgrx.amplifyapp.com

**Backend URL:** https://100-21-187-125.sslip.io/apps/6abfff81ddfe/

**Database:** PostgreSQL · app

**Version:** d772029c6f20

**Commit:** `d772029`

**Finished:** 2026-12-16
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Frontend_Host["Frontend Host<br/>Static SPA hosting"]
  n_API_Service["API Service<br/>FastAPI container"]
  n_Database["Database<br/>PostgreSQL"]
  n_Frontend_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TCP/TLS"| n_Database
```
<!-- sdlc:auto:end topology -->
