"""Error codes this story's endpoints return.

One constant per error: its HTTP status, a short machine-readable code and the message the
API sends in the body. Routes reference these in their `responses=` mapping so the OpenAPI
document (and the generated client) lists every failure a caller must handle, without any
handler logic living here.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class ErrorCode:
    status_code: int
    code: str
    message: str

    def response(self) -> dict[int, dict[str, str]]:
        """One entry for a route's `responses=` mapping, documenting this error."""
        return {self.status_code: {"description": self.message}}


# AC-010 / NFR-003: wrong email, wrong password, and sign-in while suspended or banned all
# refuse with this one generic message, so no response reveals which field was wrong or
# that the account exists at all.
AUTH_INVALID_CREDENTIALS = ErrorCode(
    status_code=401,
    code="auth_invalid_credentials",
    message="Incorrect email or password.",
)

# AC-011 / AC-012: no token, a revoked token, an idle-expired token, or a token whose
# account was suspended or banned since it was issued, are all the same to the caller.
AUTH_SESSION_INVALID = ErrorCode(
    status_code=401,
    code="auth_session_invalid",
    message="Sign in again to continue.",
)

# US-006 / AC-016: the handle is syntactically wrong (disallowed characters or length)
# versus already belonging to someone else are told apart so the caller can show the
# right message, even though both refuse the same save.
PROFILE_HANDLE_INVALID = ErrorCode(
    status_code=422,
    code="profile_handle_invalid",
    message="Handle must be 3-20 characters: lowercase letters, numbers and underscores only.",
)

PROFILE_HANDLE_TAKEN = ErrorCode(
    status_code=409,
    code="profile_handle_taken",
    message="That handle is already taken.",
)

# AC-015: the size limits on the other editable fields.
PROFILE_DISPLAY_NAME_TOO_LONG = ErrorCode(
    status_code=422,
    code="profile_display_name_too_long",
    message="Display name must be 50 characters or fewer.",
)

PROFILE_BIO_TOO_LONG = ErrorCode(
    status_code=422,
    code="profile_bio_too_long",
    message="Bio must be 280 characters or fewer.",
)

# AC-017: the avatar upload's own limits.
PROFILE_AVATAR_TOO_LARGE = ErrorCode(
    status_code=422,
    code="profile_avatar_too_large",
    message="Avatar must be 5MB or smaller.",
)

PROFILE_AVATAR_INVALID_TYPE = ErrorCode(
    status_code=422,
    code="profile_avatar_invalid_type",
    message="Avatar must be a PNG, JPEG, GIF or WEBP image.",
)
