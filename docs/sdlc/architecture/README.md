# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:summary

Approved architecture (v1) describes a generic reference MVP design (React SPA + FastAPI + PostgreSQL + AWS) rather than one tailored to the full approved requirements.

The architecture input itself states: "Because the original requirements were not available in this turn, this is a baseline MVP design that should be regenerated against the approved requirements for accuracy." Conflict to note: the approved requirements describe a full social app (posts, follows, likes, comments, reposts, hashtags, notifications, blocking, reporting, admin moderation) and approved services (S3, SendGrid, Meilisearch, Redis cache/queue), none of which appear in this architecture's components, entities or endpoints. This entry documents the architecture exactly as given; it has not been reconciled with the requirements and planning inputs.

### ARCH-002 · approved · source: architecture:components

Three components defined: a React SPA frontend, a FastAPI backend, and a PostgreSQL database.

- web_frontend: Web Frontend (React) - renders UI, stores opaque session token, sends Authorization: Bearer on every call.
- api_backend: API Backend (FastAPI) - serves REST endpoints, enforces authn/authz, encapsulates business logic.
- database: Relational Database (PostgreSQL) - stores application entities, sessions, and audit records with transactional integrity.
Note: no components are defined for S3 file storage, SendGrid email, Meilisearch search, or Redis cache/queue despite these being approved services in requirements.

### ARCH-003 · approved · source: architecture:critical_paths

Authentication flow: server-side session created on login, opaque token returned in response body, sent as a bearer token on subsequent requests, and revoked on sign-out.

User signs in with credentials; server creates a server-side session and returns an opaque token in the response body; frontend stores it and sends it as a bearer token; sign-out revokes the session. This is the only critical path documented; it does not yet cover session idle-expiry behavior (NFR-002) or ban/suspension session termination.

### ARCH-004 · approved · source: architecture:entities

Only two data entities are defined: users and sessions.

- users: id, email, password_hash, is_active, created_at
- sessions: id, user_id, token, expires_at, revoked_at, created_at
Gap to note: the approved requirements and planning epics/stories imply additional entities not yet modeled here -- posts, images, hashtags, follows, likes, comments/replies, reposts, notifications, blocks, and reports/moderation actions.

### ARCH-005 · approved · source: architecture:endpoints

Only three REST endpoints are documented: login, logout, and get-current-user.

- POST /auth/login - authenticate a user and return an opaque session token in the response body.
- POST /auth/logout - revoke the current session token.
- GET /me - return the authenticated user's profile.
Gap to note: no endpoints are documented yet for registration, email verification, profile editing, posts, hashtags, follows, feeds, search, likes, comments, reposts, notifications, blocking, reporting, or admin moderation, all of which are in the approved requirements and planning scope.

### ARCH-006 · approved · source: architecture:deployment_nodes

Three deployment nodes: static SPA hosting for the frontend, a containerized FastAPI/Uvicorn API service, and a managed PostgreSQL database.

- Frontend Host: Static SPA hosting, static files.
- API Service: FastAPI container, Python/Uvicorn.
- Database: PostgreSQL, managed PostgreSQL.
No nodes are documented for Redis, Meilisearch, S3, or SendGrid despite these being approved services.

### ARCH-007 · approved · source: architecture:technology_decisions

Technology decisions match the approved stack (React, FastAPI, PostgreSQL, AWS) with alternatives considered, but do not yet address the approved runtime services.

- Frontend: React (alternatives: Vue, Svelte) - reference SPA, manages bearer token client-side.
- Backend: FastAPI (alternatives: Django REST Framework, Flask) - async API framework with Pydantic validation and automatic OpenAPI.
- Database: PostgreSQL (alternatives: MySQL, SQLite) - transactional guarantees, JSON/full-text support.
- Cloud: AWS (alternatives: GCP, Azure) - hosts SPA, API, and managed database.
These choices are consistent with the requirements' approved stack decisions, but the architecture has not yet recorded decisions for S3, SendGrid, Meilisearch, or Redis.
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
