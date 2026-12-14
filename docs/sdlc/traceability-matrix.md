# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Self-register with email and password | US-001 | 1 | api_backend, database, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-002 | EPIC-001 | Confirm I am 13 or older at sign-up | US-002 | 1 | api_backend, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-003 | EPIC-001 | Verify my email address | US-003 | 1 | api_backend, database, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-004 | EPIC-001 | Sign in and sign out securely | US-004 | 1 | GET /me, POST /auth/login, POST /auth/logout, api_backend, database, sessions, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-005 | EPIC-001 | Keep my password protected | US-005 | 1 | api_backend, database, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-006 | EPIC-002 | Edit my public profile | US-006 | 2 | GET /me, api_backend, database, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-007 | EPIC-002 | View another user's public profile | US-007 | 2 | GET /me, api_backend, database, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-003 | Create a short text post with an optional image | US-008 | 2 | api_backend, database, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-009 | EPIC-003 | Edit my own post | US-009 | 2 | api_backend, database | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-010 | EPIC-003 | Delete my own post | US-010 | 2 | api_backend, database | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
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
