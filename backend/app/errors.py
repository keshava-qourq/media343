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
