"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from app.api_model import ApiModel


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class LogoutResponse(ApiModel):
    """What POST /auth/logout returns once the session token has been revoked."""

    success: bool = True


class ProfileResponse(ApiModel):
    """What GET /me returns: the public profile fields of US-006, plus the
    follower/following counts of US-007 (AC-018).

    `handle`, `display_name` and `bio` are unset (`None`) until the owner saves them for
    the first time (AC-015). `avatar_url` is the CDN address of the saved avatar image,
    never an app-server or raw-bucket address (AC-017, NFR-009); it is `None` until an
    avatar has been uploaded. `follower_count` and `following_count` are the counts a
    profile view shows alongside the rest of these fields (AC-018); a block in place
    between the viewer and the owner does not change what this endpoint returns, since it
    only ever returns the signed-in user's own profile (AC-019, NFR-006).
    """

    handle: str | None = None
    display_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None
    follower_count: int = 0
    following_count: int = 0


class ProfileUpdateRequest(ApiModel):
    """What PATCH /me accepts (US-006.1): any of the three fields, each left out or sent
    as `None` to leave it as it is. `handle` is validated for format and uniqueness
    (AC-016); `display_name` and `bio` are checked against their length limits
    (AC-015). None of the three is required, so a save that only changes one field
    never has to resend the others.
    """

    handle: str | None = None
    display_name: str | None = None
    bio: str | None = None
