# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `e4d859b` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
Media343 is a generated "simple social media app" consisting of two independently runnable applications in one repo: a Vite + React 19 single-page frontend containing every approved screen (currently wired to seeded sample data, not the live API), and a FastAPI 0.115 backend that provides a health check plus a working session-based auth flow (login/logout/me) while every other endpoint is a typed stub awaiting implementation. The backend persists to SQLite by default (PostgreSQL in deployment/tests) via SQLAlchemy models and Alembic migrations that run automatically on startup; the frontend talks to the API through a generated openapi-fetch client and stores its session token in localStorage. Both apps are deployed independently (Docker image for the API, Amplify static hosting for the frontend) by a GitHub Actions workflow using AWS OIDC.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for npm/Vite 6, React 19, TypeScript 5.6)
- Python 3.12
- pip
- PostgreSQL 16 (required for backend tests and for e2e/deployment parity; local dev defaults to SQLite)
- Docker (to build/run the backend image, e.g. via docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. Copy .env.example to .env and fill in any values it defines (e.g. DATABASE_URL, ALLOWED_ORIGINS, SESSION_IDLE_MINUTES) rather than inventing new ones.
3. Backend: cd backend && pip install -r requirements.txt
4. Backend: run `uvicorn app.main:app --reload` — on startup it runs Alembic migrations against DATABASE_URL (SQLite file ./app.db by default) and seeds initial users (app/seed.py).
5. Frontend: cd frontend && npm install
6. Frontend: run `npm run dev` to start the Vite dev server (defaults to calling the backend at http://localhost:8000; override with VITE_API_BASE_URL).
7. Optional: cd ../ and run `docker-compose up` to start supporting services (PostgreSQL, Meilisearch, Redis) defined in docker-compose.yml.
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `uvicorn app.main:app --reload` | Run the FastAPI backend locally with auto-reload (run from backend/, after pip install). |
| frontend dev | `npm run dev` | Start the Vite dev server for the React frontend (run from frontend/). |
| frontend build | `npm run build` | Bundle the frontend for deployment; does not typecheck. |
| frontend preview | `npm run preview` | Serve the production build locally. |
| frontend typecheck | `npm run typecheck` | Run tsc --noEmit to catch type errors the build step skips. |
| generate API client | `npm run gen:api` | Export the backend's OpenAPI spec and regenerate frontend/src/api/schema.ts from it. |
| docker compose | `docker-compose up` | Start PostgreSQL, Meilisearch and Redis containers used by the full stack. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/app` | FastAPI application: entrypoint (main.py), DB engine/session (database.py), SQLAlchemy models, Pydantic schemas, auth logic, routers, seeding and service config. |
| `backend/app/routers` | One router module per architecture component owning endpoints (currently auth.py for login/logout/me). |
| `backend/alembic` | Alembic migration environment and versioned migration scripts defining the database schema. |
| `backend/tests` | Unit and integration tests, organized by user story (e.g. test_us001_registration.py). |
| `backend/scripts` | Utility scripts: exporting the OpenAPI document and a smoke-test script. |
| `frontend/src` | React application source: screens, reusable blocks/UI library, lib utilities, and the generated API client. |
| `frontend/src/screens` | One module per approved screen (SignIn, Home, PostDetail, Profile, Notifications, Moderation, VerifyEmail). |
| `frontend/src/blocks` | Shared composable UI blocks (forms, tables, lists, theming) the screens are built from. |
| `frontend/src/api` | Generated OpenAPI schema and typed client (openapi.json, schema.ts, client.ts) — not hand-edited. |
| `frontend/src/lib` | Cross-cutting utilities: API base URL/session token handling, branding tokens, icons, navigation, UI primitives. |
| `frontend/e2e` | Playwright end-to-end acceptance specs. |
| `.github/workflows` | CI/CD: deploy.yml builds/pushes the backend Docker image and deploys the frontend to AWS Amplify via OIDC. |
| `.quorq` | Platform metadata for the Quorq AI SDLC tooling (project/handoff configuration). |
| `.devcontainer` | Dev container configuration for a consistent local development environment. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend Pydantic models extend ApiModel (app/api_model.py) so JSON fields are camelCase while Python code stays snake_case.
- One FastAPI router per approved architecture component (app/routers/*.py), registered in main.py.
- Unimplemented endpoints return a typed StubResponse (status 'not_implemented') rather than erroring, keeping the OpenAPI spec and service startable before handlers exist.
- Database schema changes go through Alembic migrations in backend/alembic/versions/, never SQLAlchemy create_all.
- Session auth uses opaque bearer tokens: only token_hash is stored server-side; clients send 'Authorization: Bearer <token>'.
- Frontend screens live one-per-file under src/screens and are composed from shared blocks in src/blocks and UI primitives in src/lib/ui.tsx.
- The frontend API client (src/api/client.ts, src/api/schema.ts) is generated via `npm run gen:api` and must not be hand-edited.
- Backend integration tests are named by user story/test case (e.g. test_us001_registration.py; test names reference TC ids per TESTING.md).
- JUnit XML test reports are written to fixed reports/junit/ paths for the platform's test dashboard, across pytest, Vitest and Playwright.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `pytest` | Run backend unit and integration tests (run from backend/; requires PostgreSQL per TESTING.md). |
| backend lint | `ruff check .` | Lint the backend Python code. |
| backend format | `ruff format .` | Format the backend Python code. |
| frontend unit tests | `npm test` | Run Vitest component tests located beside the components they cover. |
| frontend e2e tests | `npm run test:e2e` | Run Playwright acceptance tests from e2e/; builds/serves the frontend and boots the backend locally unless E2E_BASE_URL is set. |
| frontend lint | `npm run lint` | Run ESLint over the frontend app. |
| frontend format check | `npm run format:check` | Check Prettier formatting without writing changes. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| `pytest` fails to import app or can't find tests when run from an unexpected directory. | Run pytest from backend/; pytest.ini sets pythonpath = . and testpaths = tests for that location. |
| Backend tests fail or behave unexpectedly against SQLite. | Per TESTING.md, backend tests are intended to run against PostgreSQL; set DATABASE_URL to a Postgres instance (e.g. the one started by docker-compose) before running pytest. |
| Frontend `npm run build` succeeds but the app later fails type-safety checks or deployment. | `npm run build` does not typecheck; run `npm run typecheck` (tsc --noEmit) separately and fix errors before relying on a build. |
| Browser requests from the frontend to the backend are blocked by CORS. | Set ALLOWED_ORIGINS on the backend to a comma-separated list including the frontend's origin; it defaults to the Vite dev server origins (localhost:5173) only. |
| Backend container fails to start claiming alembic.ini is missing. | Ensure alembic.ini and the alembic/ directory are present beside app/ (the Dockerfile copies both); the app runs `alembic upgrade head` on startup and refuses to start otherwise. |
| Playwright e2e tests fail to connect to the backend. | Ensure backend dependencies are installed in backend/.venv (the config invokes .venv/bin/python -m uvicorn), or set E2E_BASE_URL to point at an already-running deployment instead of letting Playwright boot one locally. |
<!-- sdlc:auto:end troubleshooting -->
