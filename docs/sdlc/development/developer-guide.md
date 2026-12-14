# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `075e1cf` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
Media343 is a generated "simple social media app" delivered as two independent applications in one repo: an approved React 19 + Vite single-page app that renders its screens from seeded sample data, and a FastAPI 0.115 backend that has only a health check and scaffolded, stubbed routes (auth.py has the only implemented endpoints: login and current-user). The backend persists through SQLAlchemy models with an Alembic-managed schema (SQLite by default, PostgreSQL in Docker/tests), and the frontend talks to it through a generated openapi-typescript client. Supporting infrastructure (PostgreSQL, Meilisearch, Redis) is defined in a root docker-compose.yml for local parity with the approved AWS/PostgreSQL architecture.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for Vite 6 / React 19 frontend tooling)
- Python 3.12 (matches backend/Dockerfile)
- pip
- Docker and Docker Compose (for PostgreSQL, Meilisearch, Redis via docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository and copy .env.example to .env, filling in any values it defines.
2. From the repo root, start supporting services: `docker compose up -d` (PostgreSQL, Meilisearch, Redis, redis-queue).
3. cd backend && pip install -r requirements.txt
4. Optionally set DATABASE_URL to point at the Dockerized PostgreSQL instance instead of the default local SQLite file (app/database.py defaults to sqlite:///./app.db).
5. cd backend && uvicorn app.main:app --reload (runs Alembic migrations and seeding automatically on startup via the app lifespan).
6. In a separate shell: cd frontend && npm install
7. cd frontend && npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `uvicorn app.main:app --reload` | Runs the FastAPI app from backend/, applying Alembic migrations and seeding users on startup. |
| frontend dev | `npm run dev` | Starts the Vite dev server for the React SPA. |
| frontend build | `npm run build` | Bundles the app with Vite (does not typecheck). |
| frontend preview | `npm run preview` | Serves the production build locally. |
| regenerate API client | `npm run gen:api` | Exports the backend's OpenAPI schema and regenerates frontend/src/api/schema.ts via openapi-typescript. |
| infra up | `docker compose up -d` | Starts PostgreSQL, Meilisearch, and two Redis instances defined in docker-compose.yml. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/` | FastAPI service: app code, Alembic migrations, tests, and scripts. |
| `backend/app/` | Application code: main.py (entrypoint/lifespan), models.py (SQLAlchemy entities), schemas.py (Pydantic/ApiModel), auth.py (login/me), database.py (engine/session), services.py, seed.py, routers/. |
| `backend/alembic/` | Alembic migration environment and versioned migration scripts (versions/). |
| `backend/tests/` | Pytest suite, split into unit/ and integration/. |
| `backend/scripts/` | Utility scripts: export_openapi.py (used by gen:api) and smoke.py. |
| `frontend/` | Vite + React 19 SPA: approved screens running on seeded sample data. |
| `frontend/src/` | App source: blocks/ (UI building blocks), lib/ (api.ts, ui.tsx, icons.tsx, navigate.ts), api/ (generated client.ts and schema.ts), main.tsx entrypoint. |
| `frontend/e2e/` | Playwright acceptance tests and support fixtures (e.g. admin.ts). |
| `.devcontainer/` | VS Code devcontainer configuration. |
| `.quorq/` | Quorq platform metadata (handoff.json). |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Pydantic schemas inherit from ApiModel (app/api_model.py), serializing to camelCase JSON regardless of snake_case Python field names.
- One router per architecture component that owns endpoints; routes not yet implemented return a typed StubResponse rather than erroring, keeping the service startable and its OpenAPI spec complete.
- Database schema is managed exclusively through Alembic migrations (alembic/versions/); the app never uses create_all, and main.py stamps a pre-existing schema with the base migration if needed.
- One SQLAlchemy model class per entity in app/models.py, named and tabled plainly (e.g. User -> users).
- Frontend API calls go exclusively through the generated client in src/api/client.ts (produced by npm run gen:api), never raw fetch.
- Session auth token is returned in the login response body (not a cookie, since frontend and API run on different origins), stored via localStorage helpers in src/lib/api.ts, and sent as a bearer token ahead of the shared project-id bearer.
- Frontend build-time configuration (API base URL, project id) comes from Vite env vars (VITE_API_BASE_URL, VITE_API_PROJECT_ID) with local-dev fallbacks.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| frontend unit | `npm test` | Runs Vitest component tests located beside the components they cover, with coverage and JUnit reporting configured in vite.config.ts. |
| frontend lint | `npm run lint` | Runs ESLint over the whole frontend app; this is the gate the platform runs during development. |
| frontend format check | `npm run format:check` | Checks Prettier formatting without writing changes. |
| frontend typecheck | `npm run typecheck` | Runs tsc --noEmit; not run by npm run build. |
| frontend e2e | `npm run test:e2e` | Runs Playwright acceptance tests from e2e/; boots the backend (SQLite) and a built+served frontend unless E2E_BASE_URL is set. |
| e2e browser install | `npm run test:e2e:install` | Installs the Chromium browser Playwright needs. |
| backend tests | `pytest` | Runs backend unit and integration tests; requires a PostgreSQL database (see TESTING.md), writes JUnit XML to reports/junit/pytest.xml. |
| backend lint | `ruff check .` | Lints the backend Python code. |
| backend format | `ruff format .` | Formats the backend Python code. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| pytest fails to connect to a database | Backend tests require PostgreSQL, not the default SQLite file; start it with `docker compose up -d` and point DATABASE_URL at it (see TESTING.md). |
| Frontend requests to the API are blocked by CORS | Set ALLOWED_ORIGINS (comma-separated) on the backend to include the frontend's origin; it defaults to the Vite dev server origins (localhost:5173 / 127.0.0.1:5173) only. |
| Backend fails to start with an error about alembic.ini being missing | Ensure alembic.ini and the alembic/ directory sit beside backend/app/ (the Dockerfile copies both); do not remove them from a local checkout. |
| `npm run build` succeeds but the app is broken at runtime | The build step does not typecheck; run `npm run typecheck` separately to catch type errors before shipping. |
| Playwright e2e run times out on first execution | The webServer config does a cold production build and serve, which can take minutes in a sandbox; the configured timeouts (180s backend, 300s frontend) account for this, so let it finish rather than re-running. |
<!-- sdlc:auto:end troubleshooting -->
