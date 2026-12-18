"""The backing services this application is configured to reach, and US-006's profile
update logic (kept here, like the rest of this app's business logic, rather than in the
router: app/routers/users.py stays a thin translation of these calls into HTTP).

Each SERVICES entry maps a service to the environment variable that addresses it. The
value comes from docker-compose.yml through .env.example, so the health check reports
what the running deployment can actually reach.
"""

import os
import re

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.models import Block, User

SERVICES = {
    "meilisearch": "MEILI_URL",
    "redis": "REDIS_URL",
    "redis-queue": "REDIS_URL",
}


def configured_services() -> dict[str, bool]:
    """Each service mapped to whether its connection variable is set."""
    return {name: bool(os.getenv(var)) for name, var in SERVICES.items()}


# AC-015: the save limits on the free-text fields.
DISPLAY_NAME_MAX_LENGTH = 50
BIO_MAX_LENGTH = 280

# AC-016: lowercase letters, digits and underscores only, 3-20 characters. Saved and
# compared lowercase so "Dave123" and "dave123" are the same handle.
_HANDLE_RE = re.compile(r"^[a-z0-9_]{3,20}$")

# Kept as module constants (rather than importing app.errors here) so this service has
# no dependency on the HTTP layer; the router maps these exceptions to the error codes.
PROFILE_HANDLE_INVALID_MESSAGE = (
    "Handle must be 3-20 characters: lowercase letters, numbers and underscores only."
)
PROFILE_HANDLE_TAKEN_MESSAGE = "That handle is already taken."


class HandleInvalid(ValueError):
    """Raised when the handle fails AC-016's character/length rule."""


class HandleTaken(ValueError):
    """Raised when another user already holds this handle (AC-016)."""


class DisplayNameTooLong(ValueError):
    """Raised when the display name exceeds DISPLAY_NAME_MAX_LENGTH (AC-015)."""


class BioTooLong(ValueError):
    """Raised when the bio exceeds BIO_MAX_LENGTH (AC-015)."""


def _handle_taken(db: Session, handle: str, *, excluding_user_id: str) -> bool:
    existing = db.scalars(
        select(User).where(func.lower(User.handle) == handle, User.id != excluding_user_id)
    ).first()
    return existing is not None


def update_profile(
    db: Session,
    user: User,
    *,
    handle: str | None,
    display_name: str | None,
    bio: str | None,
) -> User:
    """Save `user`'s profile fields (AC-015), validating the handle (AC-016).

    Every argument is optional: an omitted one leaves the current value untouched, so a
    caller may save just one field at a time. Nothing is written until every given field
    has passed validation, so a rejected handle (AC-016) never drags a valid display
    name or bio down with it, and the previous handle is still the one GET /me returns.
    """
    if handle is not None:
        normalized = handle.strip().lower()
        if not _HANDLE_RE.fullmatch(normalized):
            raise HandleInvalid(PROFILE_HANDLE_INVALID_MESSAGE)
        if _handle_taken(db, normalized, excluding_user_id=str(user.id)):
            raise HandleTaken(PROFILE_HANDLE_TAKEN_MESSAGE)
    else:
        normalized = None

    if display_name is not None and len(display_name) > DISPLAY_NAME_MAX_LENGTH:
        raise DisplayNameTooLong(
            f"Display name must be {DISPLAY_NAME_MAX_LENGTH} characters or fewer."
        )
    if bio is not None and len(bio) > BIO_MAX_LENGTH:
        raise BioTooLong(f"Bio must be {BIO_MAX_LENGTH} characters or fewer.")

    if normalized is not None:
        user.handle = normalized
    if display_name is not None:
        user.display_name = display_name
    if bio is not None:
        user.bio = bio
    db.flush()
    return user


def save_avatar(db: Session, user: User, *, storage_key: str, url: str) -> User:
    """Attach the already-uploaded avatar's S3 key and CDN url to `user` (AC-017)."""
    user.avatar_storage_key = storage_key
    user.avatar_url = url
    db.flush()
    return user


def is_blocked_between(db: Session, user_a_id: str, user_b_id: str) -> bool:
    """True when either user has blocked the other (AC-019, NFR-006).

    A block is recorded in one direction (who blocked whom), but its effect is not: once
    either side has blocked the other, each is hidden from the other everywhere, so this
    checks both directions and a caller never needs to know who acted first.
    """
    existing = db.scalars(
        select(Block).where(
            or_(
                and_(Block.blocker_id == user_a_id, Block.blocked_id == user_b_id),
                and_(Block.blocker_id == user_b_id, Block.blocked_id == user_a_id),
            )
        )
    ).first()
    return existing is not None
