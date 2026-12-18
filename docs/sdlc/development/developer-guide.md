# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `2f81e44` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
Media343 is a generated "simple social media app" consisting of two independently generated applications in one repository: a Vite + React 19 single-page frontend built from an approved design (currently running on seeded sample data) and a FastAPI 0.115 backend backed by PostgreSQL (SQLite by default locally) via SQLAlchemy and Alembic migrations. The backend currently implements only session-based auth (login/logout), reading/editing the caller's own profile (handle, display name, bio, S3-backed avatar), and a health check; other routes exist as typed stubs scaffolded from the approved API spec. The frontend talks to the backend through an openapi-fetch client generated from the backend's OpenAPI document.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for Vite 6 / React 19 / npm scripts)
- Python 3.12
- pip
- PostgreSQL 16 (required for backend pytest run; see TESTING.md and docker-compose.yml)
- Docker and Docker Compose (optional, for db/meilisearch/redis via docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository
2. Copy .env.example to .env and fill in any required values (e.g. SESSION_IDLE_MINUTES, AVATAR_S3_BUCKET, AVATAR_CDN_BASE_URL, ALLOWED_ORIGINS, DATABASE_URL) as placeholders, never real credentials
3. (Optional) Run `docker compose up -d` from the repo root to start PostgreSQL, Meilisearch and Redis for local development/testing
4. cd backend && pip install -r requirements.txt
5. cd frontend && npm install
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev server | `cd backend && uvicorn app.main:app --reload` | Runs the FastAPI app locally; on startup it applies Alembic migrations and seeds initial users (app/seed.py). Defaults to a local SQLite file (./app.db) unless DATABASE_URL is set. |
| frontend dev server | `cd frontend && npm run dev` | Starts the Vite dev server for the React SPA. |
| frontend build | `cd frontend && npm run build` | Bundles the production frontend (does not typecheck). |
| frontend preview | `cd frontend && npm run preview` | Serves the production build locally. |
| generate API client | `cd frontend && npm run gen:api` | Exports the backend's OpenAPI schema and regenerates src/api/schema.ts via openapi-typescript. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `.devcontainer` | VS Code devcontainer configuration for a consistent local dev environment |
| `.github/workflows` | CI/CD: deploy.yml builds the backend Docker image, pushes it to ECR, builds the frontend, and deploys it to AWS Amplify via OIDC |
| `.quorq` | Quorq platform metadata (handoff.json, project-start.json) tracking project generation state |
| `backend` | FastAPI service: application code, Alembic migrations, tests, and helper scripts |
| `backend/app` | Application package: entrypoint (main.py), DB setup (database.py), models, schemas, auth, routers, services, storage (S3 avatars), seeding |
| `backend/alembic` | Alembic migration environment and versioned migration scripts (versions/) that define the DB schema |
| `backend/tests` | Unit and integration tests (pytest), organized per user story (us001..us010) |
| `backend/scripts` | Utility scripts: export_openapi.py (dumps OpenAPI schema) and smoke.py (smoke test) |
| `frontend` | Vite + React 19 single-page app: approved screens, UI building blocks, and generated API client |
| `frontend/src` | Application source: App.tsx shell/routing, main.tsx entrypoint, screens, blocks, api client, and lib utilities |
| `frontend/src/screens` | One module per approved screen (SignIn, Home, Profile, PostDetail, Notifications, Moderation, VerifyEmail) |
| `frontend/src/blocks` | Reusable composed UI building blocks (forms, tables, lists, page compositions, theming) |
| `frontend/src/api` | Generated API client (client.ts, schema.ts) and the exported OpenAPI document (openapi.json) |
| `frontend/src/lib` | Shared helpers: api.ts (base URL/session token), brand.ts/theme, icons, navigation, ui components |
| `frontend/e2e` | Playwright end-to-end acceptance tests |
| `docker-compose.yml` | Local infrastructure: PostgreSQL, Meilisearch, and two Redis instances |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend uses one router per approved architecture component (app/routers/) and one route per endpoint declared in the approved API spec; unimplemented routes return a typed StubResponse rather than failing
- All Pydantic request/response models extend ApiModel so JSON keys are camelCase while Python code stays snake_case (backend/app/api_model.py, schemas.py)
- Database schema is managed exclusively through Alembic migrations (backend/alembic/versions/); the app runs `alembic upgrade head` on startup rather than using SQLAlchemy create_all
- Authentication is an opaque bearer session token (never a JWT claim) resolved server-side per request; identity is never trusted from request bodies
- Frontend screens live one-per-file in src/screens/ matching the approved design; reusable composed UI lives in src/blocks/, and brand/theme tokens are centralized in src/lib/brand.ts and src/index.css
- The frontend API client (src/api/client.ts, schema.ts) is generated from the backend's OpenAPI document via `npm run gen:api` and is excluded from lint/coverage as generated code
- Backend and frontend code is each linted/formatted with their own tool (ruff for Python, ESLint/Prettier for TypeScript) and both are expected to stay clean in CI
- Test files are colocated with the code they test (frontend *.test.tsx beside components; backend tests grouped by user story under tests/unit and tests/integration)
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `cd backend && pytest` | Runs unit and integration tests; requires a PostgreSQL database (see TESTING.md) and writes a JUnit report to reports/junit/pytest.xml. |
| backend lint | `cd backend && ruff check .` | Lints the Python codebase. |
| backend format check | `cd backend && ruff format .` | Formats the Python codebase. |
| frontend unit tests | `cd frontend && npm test` | Runs Vitest component tests and writes coverage/JUnit reports. |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the whole frontend app; kept green as a development gate. |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs `tsc --noEmit`; not run as part of the build, but worth keeping clean. |
| frontend e2e | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests from e2e/; builds/serves the app and boots the backend locally unless E2E_BASE_URL is set. |
| install e2e browser | `cd frontend && npm run test:e2e:install` | Installs the Chromium browser Playwright needs before the first e2e run. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend fails to start with an error about alembic.ini or alembic/ being missing | Ensure alembic.ini and the alembic/ directory are present beside backend/app/ (the Dockerfile copies both into the image); the app refuses to start without them since migrations run on startup. |
| `pytest` run from backend/ fails to import app | Run pytest from the backend/ directory so pytest.ini's `pythonpath = .` applies, or ensure PYTHONPATH includes backend/. |
| Backend pytest suite fails against the default SQLite database | Point DATABASE_URL at a PostgreSQL instance (e.g. via `docker compose up -d db`) as described in TESTING.md; the default sqlite:///./app.db is only for ad hoc local running, not the full test suite. |
| Frontend requests fail in the browser with a CORS error | Set ALLOWED_ORIGINS (comma-separated) on the backend to include the frontend's dev/deployed origin; the default allows only http://localhost:5173 and http://127.0.0.1:5173. |
| `npm run test:e2e` fails to boot the backend | Playwright expects a Python virtualenv at backend/.venv with dependencies installed; create it and `pip install -r backend/requirements.txt` before running e2e tests, or set E2E_BASE_URL to point at an already-running deployment instead. |
| `npm run build` succeeds but the app has type errors | `npm run build` does not typecheck; run `npm run typecheck` separately to catch issues `tsc --noEmit` would report. |
<!-- sdlc:auto:end troubleshooting -->
