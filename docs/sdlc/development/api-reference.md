# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/routers/auth.py:65` | AC-009 / AC-010 / NFR-003: one generic refusal for any reason sign-in may fail, |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:90` | AC-011: ends the presented session immediately, whatever else is signed in. |
| GET | /auth/me | me_legacy | `backend/app/routers/auth.py:112` | — |
| GET | /health | health | `backend/app/main.py:88` | Liveness probe, and the only route here that is not a stub. |
| GET | /me | me | `backend/app/routers/auth.py:103` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Code only:**

- GET /auth/me
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `e4d859b`
<!-- sdlc:auto:end source -->
