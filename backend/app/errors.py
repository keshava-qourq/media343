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

# PATCH /me - AC-016: the requested @handle is already held by another account (compared
# case-insensitively, app/services.py).
HANDLE_TAKEN = (status.HTTP_409_CONFLICT, "This handle is already taken.")

# PATCH /me - AC-016: the requested @handle is blank, too short, too long, or uses a
# character other than a letter, a digit or an underscore, or does not start with a
# letter.
HANDLE_INVALID = (
    status.HTTP_422_UNPROCESSABLE_ENTITY,
    "Handles must be 3-20 characters, start with a letter, and use only letters, "
    "numbers and underscores.",
)

# PATCH /me - AC-015: the display name or bio is longer than its allowed limit
# (app/services.py DISPLAY_NAME_MAX_LENGTH, BIO_MAX_LENGTH).
PROFILE_FIELD_TOO_LONG = (
    status.HTTP_422_UNPROCESSABLE_ENTITY,
    "Display name must be at most 50 characters and bio at most 280 characters.",
)

# POST /me/avatar - AC-017: the uploaded file is not one of the accepted image types
# (app/storage.py ALLOWED_AVATAR_TYPES).
AVATAR_INVALID_TYPE = (
    status.HTTP_422_UNPROCESSABLE_ENTITY,
    "Avatar must be a PNG, JPEG or WebP image.",
)

# POST /me/avatar - AC-017: the uploaded file is larger than the allowed limit
# (app/storage.py MAX_AVATAR_BYTES).
AVATAR_TOO_LARGE = (
    status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
    "Avatar must be at most 5MB.",
)
