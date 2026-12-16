"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, true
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
