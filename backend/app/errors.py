"""Error codes for the Auth endpoints (POST /auth/login, POST /auth/logout, GET /me).

One constant per error a route can return: a 2-tuple of its HTTP status and the exact
message the route sends. Routes raise `HTTPException(*CONSTANT)` so the wording and the
status agree wherever the error appears, and the same constant documents it in the
route's `responses=`.
"""

from fastapi import status

# POST /auth/login - AC-010/NFR-003: one generic message for a wrong email, a wrong
# password, an unknown account or a suspended/banned one, so none of those can be told
# apart from the response.
INVALID_CREDENTIALS = (status.HTTP_401_UNAUTHORIZED, "Wrong email or password.")

# GET /me, POST /auth/logout, and anything else behind `current_user`: no token, an
# invalid one, or one that is expired or revoked (AC-011, AC-012).
NOT_AUTHENTICATED = (status.HTTP_401_UNAUTHORIZED, "Sign in first.")
