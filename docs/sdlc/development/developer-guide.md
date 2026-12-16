# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `06fac50` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
Media343 is a generated "simple social media app" consisting of two independently generated applications in one repository: a Vite + React 19 single-page frontend whose screens were design-approved and currently run on seeded sample data, and a FastAPI 0.115 backend that started as a bare health check and has since grown registration, email verification, age attestation, sign-in/sign-out and session handling (US-001 through US-005). The backend persists to PostgreSQL in deployment (SQLite by default for local/dev) via SQLAlchemy models and Alembic migrations that run automatically at startup, and exposes bearer-token sessions that the frontend stores in localStorage and attaches to API calls through a generated openapi-fetch client.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for the frontend, matching Vite 6 / React 19 / TypeScript 5.6 tooling in frontend/package.json)
- Python 3.12 (matches backend/Dockerfile)
- pip
- PostgreSQL 16 (required for the backend's own pytest suite per TESTING.md; SQLite is used by default otherwise)
- Docker and Docker Compose (optional, for docker-compose.yml's db/meilisearch/redis services)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. git clone the repository and cd into it
2. cp .env.example .env and fill in values as needed (e.g. DATABASE_URL, ALLOWED_ORIGINS, SESSION_IDLE_MINUTES)
3. cd backend
4. pip install -r requirements.txt
5. uvicorn app.main:app --reload   # runs Alembic migrations and seeding on startup, then serves on http://localhost:8000
6. In a second terminal: cd frontend
7. npm install
8. npm run dev   # serves the SPA on the Vite dev server, pointed at the backend via VITE_API_BASE_URL (defaults to http://localhost:8000)
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev server | `cd backend && uvicorn app.main:app --reload` | Runs the FastAPI app locally with auto-reload; applies Alembic migrations and seeds initial users on startup (app/main.py lifespan) |
| frontend dev server | `cd frontend && npm run dev` | Starts the Vite dev server for the React SPA |
| frontend build | `cd frontend && npm run build` | Bundles the production frontend with Vite (does not typecheck) |
| frontend preview | `cd frontend && npm run preview` | Serves the built frontend bundle locally |
| regenerate API client | `cd frontend && npm run gen:api` | Exports the backend's OpenAPI spec and regenerates the typed frontend API client (src/api/openapi.json, src/api/schema.ts) |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/app` | FastAPI application code: entrypoint (main.py), models.py, schemas.py, auth.py, database.py, services.py, routers/ (per-component route modules) |
| `backend/alembic` | Alembic migration environment and versioned migration scripts that define the database schema |
| `backend/tests` | Pytest unit and integration tests, organized by user story (e.g. test_us001_registration.py) |
| `backend/scripts` | Utility scripts: export_openapi.py (generates the OpenAPI document) and smoke.py |
| `frontend/src/screens` | One module per approved frontend screen (Home, Profile, SignIn, Moderation, Notifications, PostDetail) |
| `frontend/src/blocks` | Reusable composed UI building blocks (forms, tables, lists, theming) screens are built from |
| `frontend/src/lib` | Shared frontend utilities: API session/token handling (api.ts), UI primitives (ui.tsx), icons, brand tokens, navigation |
| `frontend/src/api` | Generated API client and types from the backend's OpenAPI spec (client.ts, schema.ts, openapi.json) |
| `frontend/e2e` | Playwright end-to-end acceptance tests and supporting fixtures |
| `.github/workflows` | CI/CD: deploy.yml builds the backend Docker image, builds the frontend, and deploys both via AWS (ECR + Amplify) |
| `.quorq` | Quorq platform metadata for this generated project (project-start.json, handoff.json) |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Every API request/response model extends ApiModel (app/api_model.py), which serializes fields as camelCase JSON
- One FastAPI router per architecture component that owns endpoints (backend/app/routers/)
- Unimplemented routes return a typed StubResponse placeholder rather than failing, so the service and its OpenAPI document stay complete during incremental implementation
- Database schema changes only via Alembic migrations in backend/alembic/versions/, never via SQLAlchemy create_all
- Session tokens are never stored directly: only a sha256 hash is persisted in the sessions table, compared against on each authenticated request
- Frontend screens live one-per-file under src/screens/, built from shared primitives in src/lib/ui.tsx and src/lib/icons.tsx and brand tokens in src/lib/brand.ts / index.css
- Frontend test files are colocated beside the code they cover (e.g. auth-form.test.tsx beside auth-form.tsx)
- Both backend and frontend test runners write JUnit XML to a fixed reports/junit/ path for platform consumption
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `cd backend && pytest` | Runs unit and integration tests; requires a PostgreSQL database (see TESTING.md) and writes JUnit XML to reports/junit/pytest.xml |
| backend lint | `cd backend && ruff check .` | Lints the backend Python code |
| backend format check | `cd backend && ruff format .` | Formats the backend Python code |
| frontend unit tests | `cd frontend && npm test` | Runs Vitest component tests under src/, writing coverage and JUnit XML to reports/junit/vitest.xml |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the frontend app (CI gate) |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs tsc --noEmit (not run by npm run build) |
| frontend e2e | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests from e2e/; boots the backend (SQLite) and a production frontend build locally unless E2E_BASE_URL is set |
| install e2e browsers | `cd frontend && npm run test:e2e:install` | Installs the Chromium browser Playwright needs before running test:e2e |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend fails at startup with 'alembic.ini is missing beside app/' | Ensure alembic.ini and the alembic/ directory are present alongside backend/app (the Dockerfile copies both); do not remove them from the image or working directory |
| `pytest` run from backend/ fails with ImportError for app | Run pytest from the backend/ directory so pytest.ini's pythonpath = . applies, or ensure PYTHONPATH includes backend/ |
| Backend integration tests fail or error connecting to a database | The backend test suite requires PostgreSQL (see TESTING.md); point DATABASE_URL at a running PostgreSQL instance, e.g. via `docker compose up db` |
| Frontend dev server calls fail with CORS errors | Set the backend's ALLOWED_ORIGINS env var to include the frontend origin (defaults to http://localhost:5173/127.0.0.1:5173 when unset) |
| User gets logged out unexpectedly | Sessions expire after SESSION_IDLE_MINUTES of inactivity (default 30, set in .env) or immediately if the account is suspended/banned; sign in again |
| Playwright e2e suite hangs or times out on first run | Run `npm run test:e2e:install` first to fetch the Chromium browser; also allow extra time since the webServer config does a cold production build of the frontend |
<!-- sdlc:auto:end troubleshooting -->
