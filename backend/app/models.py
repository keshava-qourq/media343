"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

# AC-011 / AC-012 / NFR-002: a user whose status is not "active" can neither sign in nor
# keep a session: suspending or banning an account takes effect the moment it is checked,
# with no separate step to revoke sessions one by one.
USER_STATUS_ACTIVE = "active"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, server_default=USER_STATUS_ACTIVE
    )
    # US-006: all optional until the owner first saves their profile (AC-015).
    # `handle` is unique (case-insensitively, enforced in the service) so AC-016 can
    # refuse a taken or invalid one; avatar_storage_key proves the image really lives in
    # S3 (AC-017) while avatar_url is the separate CDN address it is displayed from
    # (NFR-009).
    handle: Mapped[str | None] = mapped_column(String(20), nullable=True, unique=True)
    display_name: Mapped[str | None] = mapped_column(String(50), nullable=True)
    bio: Mapped[str | None] = mapped_column(String(280), nullable=True)
    avatar_storage_key: Mapped[str | None] = mapped_column(String(512), nullable=True)
    avatar_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    # US-007 / AC-018: a public profile view needs these counts. Nothing in the approved
    # API spec follows or unfollows anyone yet, so these only hold whatever a future
    # story (or, until then, a direct seed/test fixture) sets on the row; GET /me reports
    # them as they stand, defaulting to 0 for a brand-new account.
    follower_count: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")
    following_count: Mapped[int] = mapped_column(Integer, nullable=False, server_default="0")


class Block(Base):
    """One user hiding another from themselves, and themselves from the other (US-007).

    AC-019 / NFR-006: a block is directional to record (who acted), but its effect is
    symmetric -- neither party sees the other anywhere in the app -- which is why
    `is_blocked_between` (app.services) checks both directions rather than just one.
    """

    __tablename__ = "blocks"
    __table_args__ = (UniqueConstraint("blocker_id", "blocked_id", name="uq_blocks_pair"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    blocker_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    blocked_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class UserSession(Base):
    """An opaque session token issued at sign-in (US-004).

    Only `token_hash` is stored, never the token itself, the same way a password is never
    stored in the clear. `last_seen_at` slides forward on every authenticated use, so idle
    expiry (AC-012) is measured from the last time the token was actually used, and
    `revoked_at` is set the moment the session is signed out (AC-011).
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
