# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Self-register with email and password | US-001 | 1 | api_backend, database, users | backend/tests/integration/test_us001_registration.py, frontend/playwright.config.ts, frontend/src/api/openapi.json, frontend/src/api/schema.ts, frontend/src/blocks/auth-form.tsx +23 more | b0fb71f | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 8d3d73122783 |
| US-002 | EPIC-001 | Confirm I am 13 or older at sign-up | US-002 | 1 | api_backend, users, web_frontend | backend/tests/integration/test_us002_age_confirmation.py, frontend/src/screens/SignIn.test.tsx, frontend/src/screens/SignIn.tsx | 67cf21f | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 8d3d73122783 |
| US-003 | EPIC-001 | Verify my email address | US-003 | 1 | api_backend, database, users | backend/tests/integration/test_us003_email_verification.py, frontend/src/App.tsx, frontend/src/blocks/auth-form.test.tsx, frontend/src/blocks/auth-form.tsx, frontend/src/screens/VerifyEmail.test.tsx +1 more | f2c5398 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 8d3d73122783 |
| US-004 | EPIC-001 | Sign in and sign out securely | US-004 | 1 | GET /me, POST /auth/login, POST /auth/logout, api_backend, database, sessions, users, web_frontend | .env.example, README.md, backend/alembic/versions/0002_sessions.py, backend/app/auth.py, backend/app/errors.py +12 more | 83e58bd | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | 8d3d73122783 |
| US-005 | EPIC-001 | Keep my password protected | US-005 | 1 | api_backend, database, users | backend/tests/integration/test_us005_password_security.py, frontend/src/screens/SignIn.test.tsx, frontend/src/screens/SignIn.tsx | aaba43b | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 8d3d73122783 |
| US-006 | EPIC-002 | Edit my public profile | US-006 | 2 | GET /me, api_backend, database, users, web_frontend | .env.example, README.md, backend/alembic/versions/0006_profile_fields.py, backend/app/errors.py, backend/app/main.py +14 more | e050124 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 8d3d73122783 |
| US-007 | EPIC-002 | View another user's public profile | US-007 | 2 | GET /me, api_backend, database, users, web_frontend | README.md, backend/alembic/versions/0007_profile_counts_and_blocks.py, backend/app/models.py, backend/app/routers/auth.py, backend/app/schemas.py +6 more | 3da94d5 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 8d3d73122783 |
| US-008 | EPIC-003 | Create a short text post with an optional image | US-008 | 2 | api_backend, database, web_frontend | backend/tests/integration/test_us008_post.py, frontend/src/blocks/index.ts, frontend/src/blocks/post-composer.test.tsx, frontend/src/blocks/post-composer.tsx, frontend/src/screens/Home.test.tsx +1 more | ab8ae24 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 8d3d73122783 |
| US-009 | EPIC-003 | Edit my own post | US-009 | 2 | api_backend, database | backend/tests/integration/test_us009_edit_post.py, frontend/src/screens/PostDetail.test.tsx, frontend/src/screens/PostDetail.tsx, frontend/src/screens/Profile.test.tsx | 21f69f0 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 8d3d73122783 |
| US-010 | EPIC-003 | Delete my own post | US-010 | 2 | api_backend, database | backend/tests/integration/test_us010_delete_post.py, frontend/src/screens/PostDetail.test.tsx, frontend/src/screens/Profile.test.tsx | c6f306d | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 8d3d73122783 |
| US-011 | EPIC-003 | Tag posts with hashtags | US-011 | 3 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-012 | EPIC-004 | Follow and unfollow any account | US-012 | 3 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-013 | EPIC-004 | View my reverse-chronological home feed | US-013 | 3 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-014 | EPIC-004 | Explore and search recent posts and people | US-014 | 3 | api_backend, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-015 | EPIC-005 | Like and unlike a post | US-015 | 3 | api_backend, database | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-016 | EPIC-005 | Comment and reply in threads | US-016 | 4 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-017 | EPIC-005 | Repost/share a post | US-017 | 4 | api_backend, database | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-018 | EPIC-006 | Receive in-app notifications for key activity | US-018 | 4 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-019 | EPIC-006 | Control optional email notifications | US-019 | 4 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-020 | EPIC-007 | Block and unblock a user | US-020 | 4 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-021 | EPIC-007 | Report a post or account | US-021 | 5 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-022 | EPIC-007 | Review reports in an admin interface | US-022 | 5 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-023 | EPIC-007 | Remove content and suspend or ban users | US-023 | 5 | api_backend, database, sessions, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-024 | EPIC-008 | Use the app on any device via a responsive web browser | US-024 | 5 | web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-025 | EPIC-008 | Use the app free of charge | US-025 | 5 | web_frontend | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
<!-- sdlc:auto:end matrix -->
