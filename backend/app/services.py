"""The backing services this application is configured to reach, and the profile logic
of US-006 (view and edit the public profile, avatar upload to S3).

Each entry in SERVICES maps a service to the environment variable that addresses it. The
value comes from docker-compose.yml through .env.example, so the health check reports
what the running deployment can actually reach.
"""

import os
import re

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import storage
from app.errors import (
    AVATAR_INVALID_TYPE,
    AVATAR_TOO_LARGE,
    HANDLE_INVALID,
    HANDLE_TAKEN,
    PROFILE_FIELD_TOO_LONG,
)
from app.models import User
from app.schemas import ProfileResponse, ProfileUpdateRequest

SERVICES = {
    "meilisearch": "MEILI_URL",
    "redis": "REDIS_URL",
    "redis-queue": "REDIS_URL",
    "s3": "AVATAR_S3_BUCKET",
}


def configured_services() -> dict[str, bool]:
    """Each service mapped to whether its connection variable is set."""
    return {name: bool(os.getenv(var)) for name, var in SERVICES.items()}


# US-006 (AC-016): 3-20 characters, starting with a letter, using only letters, digits
# and underscores. Case is kept as saved, but uniqueness is always compared
# case-insensitively (below), so `@Carlos` and `@carlos` are the same handle.
HANDLE_PATTERN = re.compile(r"^[A-Za-z][A-Za-z0-9_]{2,19}$")

# US-006 (AC-015): the allowed limits a display name and a bio are checked against.
DISPLAY_NAME_MAX_LENGTH = 50
BIO_MAX_LENGTH = 280


def _normalize_handle(handle: str) -> str:
    """`handle` with a leading "@" (if the caller sent one) and surrounding space removed."""
    return handle.strip().lstrip("@")


def _validate_handle(session: Session, handle: str, *, current_user_id: str) -> str:
    """The normalised handle, once it is confirmed valid and available (AC-016).

    Raises HANDLE_INVALID for anything blank, too short, too long, or using a
    character other than a letter, a digit or an underscore; raises HANDLE_TAKEN when
    another account already holds it. Saving your own current handle again is not a
    conflict with yourself.
    """
    normalized = _normalize_handle(handle)
    if not HANDLE_PATTERN.match(normalized):
        raise HTTPException(*HANDLE_INVALID)
    existing = session.scalars(
        select(User).where(func.lower(User.handle) == normalized.lower())
    ).first()
    if existing is not None and str(existing.id) != str(current_user_id):
        raise HTTPException(*HANDLE_TAKEN)
    return normalized


def _validate_profile_fields(display_name: str | None, bio: str | None) -> None:
    """Raises PROFILE_FIELD_TOO_LONG when either field is over its allowed limit (AC-015)."""
    too_long = (display_name is not None and len(display_name) > DISPLAY_NAME_MAX_LENGTH) or (
        bio is not None and len(bio) > BIO_MAX_LENGTH
    )
    if too_long:
        raise HTTPException(*PROFILE_FIELD_TOO_LONG)


def update_profile(session: Session, user: User, body: ProfileUpdateRequest) -> User:
    """Apply `body` to `user`'s profile, validating every field before any is written.

    A field left out of `body` (`None`) keeps its current value, so a save that only
    changes one field never has to resend the others (AC-015). Nothing is written to
    `user` until every provided field has passed validation, so a rejected handle never
    leaves the display name or bio half-saved alongside it.
    """
    normalized_handle = (
        _validate_handle(session, body.handle, current_user_id=str(user.id))
        if body.handle is not None
        else None
    )
    _validate_profile_fields(body.display_name, body.bio)

    if normalized_handle is not None:
        user.handle = normalized_handle
    if body.display_name is not None:
        user.display_name = body.display_name
    if body.bio is not None:
        user.bio = body.bio
    session.commit()
    return user


def view_profile(user: User) -> ProfileResponse:
    """`user`'s public profile, as GET /me returns it (US-007, AC-018).

    GET /me is the signed-in user's own profile: there is no endpoint in this story's API
    spec that fetches another user's profile. So a block between `user` and anyone else
    never has anything to hide here (AC-019, NFR-006) -- it only ever affects what a
    *different* person's call to this same endpoint would show, which is always their
    own account, never `user`'s.
    """
    return ProfileResponse(
        handle=user.handle,
        display_name=user.display_name,
        bio=user.bio,
        avatar_url=user.avatar_url,
        follower_count=user.follower_count,
        following_count=user.following_count,
    )


def save_avatar(session: Session, user: User, *, content: bytes, content_type: str) -> User:
    """Upload `content` to S3 and save the CDN address it is served at (AC-017, NFR-009)."""
    if content_type not in storage.ALLOWED_AVATAR_TYPES:
        raise HTTPException(*AVATAR_INVALID_TYPE)
    if len(content) > storage.MAX_AVATAR_BYTES:
        raise HTTPException(*AVATAR_TOO_LARGE)
    key = storage.build_avatar_key(str(user.id), content_type)
    storage.upload_avatar(key, content, content_type)
    user.avatar_url = storage.avatar_cdn_url(key)
    session.commit()
    return user
