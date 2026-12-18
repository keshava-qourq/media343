# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:summary

Approved v1 architecture is a generic baseline MVP (React SPA + FastAPI + PostgreSQL + AWS) covering only authentication; it explicitly states it was produced without the full approved requirements and should be regenerated for accuracy.

Architecture input states: 'A generic web application using the reference stack (React SPA, FastAPI backend, PostgreSQL database, AWS deployment)... Because the original requirements were not available in this turn, this is a baseline MVP design that should be regenerated against the approved requirements for accuracy.' Frontend and API are served from separate origins; authentication uses server-side sessions with an opaque bearer token returned in the login body and revoked on sign-out. CONFLICT/GAP: the approved requirements (profiles, posts/hashtags, follows/feeds, interactions, notifications, moderation, search, cache, queue, email, S3) are not reflected in this architecture's components, entities or endpoints -- only auth/session scaffolding is described. This should be confirmed and regenerated before build against the full requirement set.

**Related:** REQ-TECH-STACK

### ARCH-002 · approved · source: architecture:components

Three components defined: a React web frontend, a FastAPI API backend, and a PostgreSQL database.

web_frontend: Web Frontend (React) -- single-page app that renders the UI, stores the opaque session token, and sends Authorization: Bearer on every API call. api_backend: API Backend (FastAPI) -- serves REST endpoints, enforces authentication/authorization, encapsulates business logic. database: Relational Database (PostgreSQL) -- stores application entities, sessions, and audit records with transactional integrity. No components are described yet for file storage, email, search or cache/queue despite these being approved services in requirements.

**Related:** ARCH-001

### ARCH-003 · approved · source: architecture:critical_paths

Only critical path documented is authentication: sign-in creates a server-side session with an opaque bearer token; sign-out revokes it.

User signs in with credentials; the server creates a server-side session and returns an opaque token in the response body. The frontend stores it and sends it as a bearer token on subsequent requests. Sign-out revokes the session. No critical paths are yet documented for posting, feeds, follows, interactions, notifications or moderation.

**Related:** ARCH-002

### ARCH-004 · approved · source: architecture:entities

Only two entities are modeled: users and sessions.

users: id, email, password_hash, is_active, created_at. sessions: id, user_id, token, expires_at, revoked_at, created_at. No entities yet for posts, profiles, follows, likes, comments, reposts, hashtags, notifications, reports or blocks, which the approved requirements require.

**Related:** ARCH-002

### ARCH-005 · approved · source: architecture:endpoints

Only three baseline auth endpoints are defined.

POST /auth/login -- authenticate a user and return an opaque session token in the response body. POST /auth/logout -- revoke the current session token. GET /me -- return the authenticated user's profile. No endpoints yet for profiles, posts, feeds, follows, interactions, notifications, moderation or search.

**Related:** ARCH-002, ARCH-003

### ARCH-006 · approved · source: architecture:deployment_nodes

Three deployment nodes: static SPA hosting, a FastAPI container service, and a managed PostgreSQL database.

Frontend Host: Static SPA hosting, static files. API Service: FastAPI container, Python/Uvicorn. Database: PostgreSQL, Managed PostgreSQL. No nodes yet described for Redis (cache/queue), Meilisearch (search), S3 (file storage) or SendGrid (email) despite these being approved services.

**Related:** ARCH-002

### ARCH-007 · approved · source: architecture:technology_decisions

Reference technology choices confirmed: React, FastAPI, PostgreSQL and AWS, matching the requirements-approved stack.

Frontend: React (alternatives considered: Vue, Svelte) -- reference SPA framework, serves UI from its own origin, manages bearer token in client storage. Backend: FastAPI (alternatives: Django REST Framework, Flask) -- reference async Python API framework with Pydantic validation and automatic OpenAPI. Database: PostgreSQL (alternatives: MySQL, SQLite) -- reference relational store with transactional guarantees and built-in JSON/full-text support. Cloud: AWS (alternatives: GCP, Azure) -- reference cloud for hosting the SPA, API and managed database. These align with REQ-TECH-STACK; no architecture-level decisions yet recorded for the approved services (S3, SendGrid, Meilisearch, Redis).

**Related:** REQ-TECH-STACK
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web_frontend | Web Frontend | React | Single-page application that renders the UI, stores the opaque session token, and sends Authorization: Bearer on every API call. | api_backend |
| api_backend | API Backend | FastAPI | Serves REST endpoints, enforces authentication and authorization, and encapsulates business logic. | database |
| database | Relational Database | PostgreSQL | Stores application entities, sessions, and audit records with transactional integrity. | — |

```mermaid
graph TD
  c_web_frontend["Web Frontend"]
  c_api_backend["API Backend"]
  c_database["Relational Database"]
  c_web_frontend --> c_api_backend
  c_api_backend --> c_database
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Authentication

User signs in with credentials; the server creates a server-side session and returns an opaque token in the response body. The frontend stores it and sends it as a bearer token on subsequent requests. Sign-out revokes the session.

- **Components:** web_frontend, api_backend, database
- **Modules:** auth_router, session_service, user_repository
- **Key functions:** login(email, password), create_session(user_id), validate_bearer_token(token), logout(token)

```mermaid
sequenceDiagram
  participant F as Frontend
  participant A as API
  participant D as Database
  F->>A: POST /auth/login email and password
  A->>D: verify credentials
  D-->>A: user record
  A->>D: insert session with opaque token
  A-->>F: 200 token in body
  F->>A: GET /me Authorization Bearer token
  A->>D: lookup session by token
  D-->>A: session valid
  A-->>F: 200 user profile
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Frontend Host | Static SPA hosting | Static files | CDN-backed static | dev |
| API Service | FastAPI container | Python/Uvicorn | Horizontal | dev |
| Database | PostgreSQL | Managed PostgreSQL | Vertical with read replicas optional | dev |

| Source | Target | Protocol |
|---|---|---|
| Frontend Host | API Service | HTTPS |
| API Service | Database | TCP/TLS |

```mermaid
graph LR
  n_Frontend_Host["Frontend Host<br/>Static SPA hosting"]
  n_API_Service["API Service<br/>FastAPI container"]
  n_Database["Database<br/>PostgreSQL"]
  n_Frontend_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TCP/TLS"| n_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
