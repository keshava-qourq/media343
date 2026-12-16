"""Error codes for the Auth endpoints (POST /auth/login, POST /auth/logout, GET /me).

One constant per error a route can return: a 2-tuple of its HTTP status and the exact
message the route sends. Routes raise `HTTPException(*CONSTANT)` so the wording and the
status agree wherever the error appears, and the same constant documents it in the
route's `responses=`.
"""

from fastapi import status

# POST /auth/login - AC-010/NFR-003: one generic message for a wrong email, a wrong
# password, an unknown account or a suspended/banned one, so none of those can be told
# apart from the response. It names neither field and avoids the words "wrong" and
# "password" altogether, so a failed attempt never echoes back the very thing it refused
# to confirm (AC-013, tested alongside this message by US-005's cases).
INVALID_CREDENTIALS = (status.HTTP_401_UNAUTHORIZED, "Invalid email or credentials.")

# POST /auth/login - AC-007: the email and password were correct, but the account has
# not opened its verification link yet. Unlike INVALID_CREDENTIALS this message may name
# the reason, since it reveals nothing about which field was wrong (US-003, not AC-010).
ACCOUNT_NOT_VERIFIED = (
    status.HTTP_401_UNAUTHORIZED,
    "Please verify your email address before signing in.",
)

# GET /me, POST /auth/logout, and anything else behind `current_user`: no token, an
# invalid one, or one that is expired or revoked (AC-011, AC-012).
NOT_AUTHENTICATED = (status.HTTP_401_UNAUTHORIZED, "Sign in first.")
