"""Credentials, passwords and sessions: shared by the seed script, the test kit and
US-004's login/logout/me routes (app/routers/auth.py).

No endpoint is declared here: every route this story exposes lives in
app/routers/auth.py, built against the approved API spec. This module only holds the
logic that would otherwise be duplicated between that router, app/seed.py and
tests/conftest.py.

SESSION_IDLE_MINUTES configures AC-012's idle expiry: a session not used for that long is
no longer valid. Read with os.getenv() on every check (never cached at import) so a test
can tighten it with monkeypatch.setenv without restarting the process.
"""

import hashlib
import os
import secrets
from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import uuid4

import bcrypt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import USER_STATUS_ACTIVE, User, UserSession

ADMIN_ROLE = "admin"
USER_ROLE = "user"

# AC-007 / AC-008: an account whose verification link has not (yet, or ever) been opened
# is stored with this status. It is distinct from "suspended"/"banned": those refuse with
# the same generic message as a wrong password (NFR-003), but an unverified account is
# told, specifically, to verify its email (US-003's own test cases require the distinct
# message; AC-010's generic-message rule only covers the wrong-email/wrong-password case).
USER_STATUS_UNVERIFIED = "unverified"

# The users table may come from the approved data model, so its key is read, not assumed:
# an integer key is made by the database, a text key here.
_KEY_COLUMN = User.__mapper__.primary_key[0]
_KEY = User.__mapper__.get_property_by_column(_KEY_COLUMN).key


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:  # not a bcrypt hash
        return False


def find_user(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


def ensure_user(
    session: Session,
    *,
    email: str,
    password: str,
    role: str,
    status: str | None = None,
    verified: bool = True,
) -> bool:
    """Create the user unless one with this email exists. True when it was created.

    `status` names the account's state directly (used by the test kit for e.g.
    "suspended"). Without it, `verified` chooses between the normal active state and
    US-003's unverified one, matching what the registration flow (US-001) and the
    verification link (US-003) would have left behind.

    An explicit `status` passed for an email that already exists is applied to that
    existing account (the way an operator's suspension or reinstatement would change
    it, AC-011/NFR-002), rather than being silently ignored: the account already found
    still gets its state updated even though it is not re-created. Calls that never pass
    `status` (seeding, most of the test kit) keep working exactly as before: an existing
    account is left untouched.
    """
    existing = find_user(session, email)
    if existing is not None:
        if status is not None and existing.status != status:
            existing.status = status
            session.flush()
        return False
    resolved_status = status
    if resolved_status is None:
        resolved_status = USER_STATUS_ACTIVE if verified else USER_STATUS_UNVERIFIED
    values: dict[str, Any] = {
        "email": email,
        "password_hash": hash_password(password),
        "role": role,
        "status": resolved_status,
    }
    if _KEY_COLUMN.type.python_type is str:
        values[_KEY] = str(uuid4())
    session.add(User(**values))
    session.flush()
    return True


def _idle_timeout() -> timedelta:
    minutes = int(os.getenv("SESSION_IDLE_MINUTES", "30"))
    return timedelta(minutes=minutes)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def issue_session(session: Session, user: User) -> str:
    """Create a new opaque session for `user` and return the token (AC-009).

    Only the token's hash is stored: the token itself exists nowhere but in the caller's
    response, exactly like a password is never stored in the clear.
    """
    token = secrets.token_urlsafe(32)
    now = datetime.now(UTC)
    session.add(
        UserSession(
            id=str(uuid4()),
            user_id=str(getattr(user, _KEY)),
            token_hash=_hash_token(token),
            created_at=now,
            last_seen_at=now,
        )
    )
    session.flush()
    return token


def resolve_session(session: Session, token: str) -> tuple[User, UserSession] | None:
    """The user and session row a still-valid token names, or None.

    None when the token is unknown, was signed out (AC-011), has been idle past
    SESSION_IDLE_MINUTES (AC-012), or now names a suspended or banned account
    (NFR-002): all the same refusal to the caller. A still-valid use slides the idle
    window forward by updating `last_seen_at`.
    """
    row = session.scalars(
        select(UserSession).where(UserSession.token_hash == _hash_token(token))
    ).first()
    if row is None or row.revoked_at is not None:
        return None
    now = datetime.now(UTC)
    last_seen = (
        row.last_seen_at if row.last_seen_at.tzinfo else row.last_seen_at.replace(tzinfo=UTC)
    )
    if now - last_seen > _idle_timeout():
        return None
    user = session.get(User, row.user_id)
    if user is None or user.status != USER_STATUS_ACTIVE:
        return None
    row.last_seen_at = now
    session.flush()
    return user, row


def revoke_session(session: Session, token: str) -> bool:
    """End the session this token names. True when an active session was ended (AC-011)."""
    row = session.scalars(
        select(UserSession).where(UserSession.token_hash == _hash_token(token))
    ).first()
    if row is None or row.revoked_at is not None:
        return False
    row.revoked_at = datetime.now(UTC)
    session.flush()
    return True
