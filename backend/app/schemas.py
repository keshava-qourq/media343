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
    """GET /me success body: the caller's own profile (US-006: handle, display name,
    bio and avatar are optional until the owner has saved them)."""

    id: str
    email: str
    role: str
    handle: str | None = None
    display_name: str | None = None
    bio: str | None = None
    # AC-017 / NFR-009: the S3 object key proves the image is actually stored in S3,
    # while avatar_url is the separate CDN-fronted address the avatar is displayed from.
    avatar_storage_key: str | None = None
    avatar_url: str | None = None
    # AC-018 (US-007): a public profile view needs the counts of who follows this user
    # and who this user follows; defaulted to 0 until the following/follower logic exists.
    follower_count: int = 0
    following_count: int = 0


class ProfileUpdateRequest(ApiModel):
    """PATCH /me body (US-006): every field is optional, so a caller may save just one
    of them; an omitted field leaves the current value untouched. The handle is
    validated and checked for uniqueness server-side (AC-016); display name and bio are
    checked against their length limits (AC-015)."""

    handle: str | None = None
    display_name: str | None = None
    bio: str | None = None


class LoginRequest(ApiModel):
    """POST /auth/login body: the credentials the user typed."""

    email: str
    password: str


class LoginResponse(ApiModel):
    """POST /auth/login success body: the opaque session token to send back as a bearer token."""

    token: str


class LogoutResponse(ApiModel):
    """POST /auth/logout success body: confirms the presented session token is now revoked."""

    revoked: bool = True
