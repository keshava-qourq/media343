# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/routers/auth.py:80` | AC-009 / AC-010 / NFR-003: one generic refusal for any reason sign-in may fail, |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:105` | AC-011: ends the presented session immediately, whatever else is signed in. |
| GET | /auth/me | me_legacy | `backend/app/routers/auth.py:127` | — |
| GET | /health | health | `backend/app/main.py:90` | Liveness probe, and the only route here that is not a stub. |
| GET | /me | me | `backend/app/routers/auth.py:118` | — |
| PATCH | /me | update_me | `backend/app/routers/users.py:39` | — |
| POST | /me/avatar | upload_my_avatar | `backend/app/routers/users.py:74` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Code only:**

- GET /auth/me
- PATCH /me
- POST /me/avatar
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `2f81e44`
<!-- sdlc:auto:end source -->
