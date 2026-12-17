"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, true
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

# Account status (US-004, AC-010/AC-011): a suspended or banned account keeps its row,
# but cannot sign in and loses any session it already held.
STATUS_ACTIVE = "active"
STATUS_SUSPENDED = "suspended"
STATUS_BANNED = "banned"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default=STATUS_ACTIVE, server_default=STATUS_ACTIVE
    )
    # US-003 (AC-007): whether this account has opened its verification link yet; an
    # unverified account cannot sign in. Defaults true so an account made without
    # stating otherwise keeps working exactly as it did before this column existed.
    verified: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=true()
    )
    # US-002 (AC-005): the registration form's age self-attestation. Every account this
    # application creates was registered with that checkbox confirmed -- an attempt made
    # with it unchecked is blocked before an account is ever created -- so this is always
    # true for a row that exists.
    age_confirmed: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=true()
    )
    # US-006 public profile fields (AC-015). All unset until the owner saves them for
    # the first time (GET /me returns them as null, app/schemas.py `ProfileResponse`).
    # `handle` is unique (compared case-insensitively by app/services.py, AC-016); a
    # user who has never chosen one has no row competing for any handle, so this stays
    # nullable rather than defaulting to something derived (e.g. from the email).
    handle: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    display_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    bio: Mapped[str | None] = mapped_column(String(500), nullable=True)
    # The CDN address of the saved avatar (AC-017, NFR-009), never the S3 bucket's own
    # address: app/storage.py builds it from AVATAR_CDN_DOMAIN once the upload succeeds.
    avatar_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    # US-007 (AC-018): the counts a profile view shows alongside the rest of its fields.
    # There is no follow/unfollow endpoint in this story's API spec, so these are plain
    # counters on the row itself rather than derived from a follows table; they default
    # to 0 for an account nobody has ever followed and stay there until something sets
    # them (seed data or, in a later story, a follow/unfollow endpoint).
    follower_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default="0"
    )
    following_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default="0"
    )


class UserSession(Base):
    """An opaque bearer session (AC-011, AC-012): one row per token issued by /auth/login.

    `token_hash` stores sha256(token), never the token itself, so a leaked database
    cannot be used to forge a session. `last_seen_at` is touched on every authenticated
    request and compared against the configured idle timeout (app/auth.py) to enforce
    AC-012; `revoked_at` is set once, by sign-out, to enforce AC-011.
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
