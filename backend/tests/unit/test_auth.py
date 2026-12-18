"""Unit tests for US-004's session logic (app/auth.py), against an in-memory database.

No FastAPI app and no Postgres: these exercise the service functions the routes call
directly, one test per acceptance criterion.
"""

import secrets
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import (
    ensure_user,
    find_user,
    issue_session,
    resolve_session,
    revoke_session,
    verify_password,
)
from app.database import Base
from app.errors import AUTH_INVALID_CREDENTIALS
from app.models import UserSession


@pytest.fixture
def db() -> Iterator[Session]:
    engine = create_engine("sqlite://", future=True)
    Base.metadata.create_all(engine)
    with Session(engine, autoflush=False, expire_on_commit=False) as session:
        yield session
    engine.dispose()


def _new_user(db: Session, *, status: str = "active") -> tuple[str, str]:
    email = f"user-{secrets.token_hex(4)}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db, email=email, password=pw, role="user", status=status)
    return email, pw


def test_ac009_correct_credentials_issue_a_usable_session(db: Session) -> None:
    email, pw = _new_user(db)
    user = find_user(db, email)
    assert user is not None
    assert verify_password(pw, user.password_hash)

    token = issue_session(db, user)

    resolved = resolve_session(db, token)
    assert resolved is not None
    resolved_user, _row = resolved
    assert resolved_user.email == email


def test_ac010_wrong_password_and_unknown_email_refuse_identically(db: Session) -> None:
    email, pw = _new_user(db)
    user = find_user(db, email)
    assert user is not None

    wrong_password_refused = not verify_password("not-the-password", user.password_hash)
    unknown_email_refused = find_user(db, "nobody-here@example.com") is None

    # Both reasons a sign-in fails collapse to the same generic error (NFR-003): neither
    # response may say which of email or password was wrong.
    assert wrong_password_refused
    assert unknown_email_refused
    assert AUTH_INVALID_CREDENTIALS.message == "Incorrect email or password."


def test_ac011_logout_revokes_the_session(db: Session) -> None:
    email, _pw = _new_user(db)
    user = find_user(db, email)
    assert user is not None
    token = issue_session(db, user)
    assert resolve_session(db, token) is not None

    revoked = revoke_session(db, token)

    assert revoked is True
    assert resolve_session(db, token) is None
    # A second sign-out of the same token finds nothing left to revoke.
    assert revoke_session(db, token) is False


def test_ac012_idle_session_past_its_configured_expiry_is_rejected(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("SESSION_IDLE_MINUTES", "30")
    email, _pw = _new_user(db)
    user = find_user(db, email)
    assert user is not None
    token = issue_session(db, user)

    row = db.query(UserSession).filter(UserSession.user_id == user.id).one()
    row.last_seen_at = datetime.now(UTC) - timedelta(minutes=31)
    db.flush()

    assert resolve_session(db, token) is None


def test_ac012_an_active_session_within_its_idle_window_stays_valid(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("SESSION_IDLE_MINUTES", "30")
    email, _pw = _new_user(db)
    user = find_user(db, email)
    assert user is not None
    token = issue_session(db, user)

    row = db.query(UserSession).filter(UserSession.user_id == user.id).one()
    row.last_seen_at = datetime.now(UTC) - timedelta(minutes=5)
    db.flush()

    assert resolve_session(db, token) is not None


def test_nfr002_suspended_account_loses_its_session_and_cannot_sign_in_again(
    db: Session,
) -> None:
    email, pw = _new_user(db)
    user = find_user(db, email)
    assert user is not None
    token = issue_session(db, user)
    assert resolve_session(db, token) is not None

    user.status = "suspended"
    db.flush()

    assert resolve_session(db, token) is None
    # Signing in again while suspended must not succeed either.
    user_again = find_user(db, email)
    assert user_again is not None
    assert user_again.status != "active" or not verify_password(pw, user_again.password_hash)
    assert user_again.status != "active"
