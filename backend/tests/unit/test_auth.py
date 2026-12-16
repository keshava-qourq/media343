"""Unit tests for US-004.1: sign-in, sign-out and session expiry logic.

Each test calls `app.auth` directly, with no HTTP layer, against the shared `db_session`
fixture (tests/conftest.py), which runs on a real PostgreSQL transaction rolled back at
the test's end.
"""

import secrets
from datetime import UTC, datetime, timedelta

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.auth import (
    IDLE_TIMEOUT,
    USER_ROLE,
    LoginRequest,
    current_session,
    ensure_user,
    find_active_session,
    find_user,
    login,
    revoke_session,
)
from app.errors import INVALID_CREDENTIALS
from app.models import STATUS_BANNED, STATUS_SUSPENDED, UserSession


def _email() -> str:
    return f"unit-{secrets.token_urlsafe(8).lower()}@example.com"


def test_ac009_correct_credentials_sign_in_and_can_be_used(db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    response = login(LoginRequest(email=email, password=pw), db_session)

    assert response.token
    row, user = current_session(response.token, db_session)
    assert user.email == email
    assert isinstance(row, UserSession)


def test_ac010_wrong_password_is_refused_generically(db_session: Session) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(16), role=USER_ROLE)

    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email=email, password=secrets.token_urlsafe(16)), db_session)

    assert excinfo.value.status_code == INVALID_CREDENTIALS[0]
    assert excinfo.value.detail == INVALID_CREDENTIALS[1]


def test_ac010_unknown_email_gets_the_identical_message(db_session: Session) -> None:
    existing_email = _email()
    ensure_user(
        db_session, email=existing_email, password=secrets.token_urlsafe(16), role=USER_ROLE
    )
    with pytest.raises(HTTPException) as wrong_password:
        login(LoginRequest(email=existing_email, password=secrets.token_urlsafe(16)), db_session)

    with pytest.raises(HTTPException) as unknown_email:
        login(
            LoginRequest(email="nobody-" + _email(), password=secrets.token_urlsafe(16)),
            db_session,
        )

    assert unknown_email.value.status_code == wrong_password.value.status_code
    assert unknown_email.value.detail == wrong_password.value.detail


def test_ac010_suspended_account_cannot_sign_in(db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, status=STATUS_SUSPENDED)

    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email=email, password=pw), db_session)

    assert excinfo.value.status_code == INVALID_CREDENTIALS[0]
    assert excinfo.value.detail == INVALID_CREDENTIALS[1]


def test_ac011_logout_revokes_the_session(db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    token = login(LoginRequest(email=email, password=pw), db_session).token
    row, _ = current_session(token, db_session)

    revoke_session(db_session, row)

    assert find_active_session(db_session, token) is None
    with pytest.raises(HTTPException):
        current_session(token, db_session)


def test_ac011_banning_ends_an_already_active_session(db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    token = login(LoginRequest(email=email, password=pw), db_session).token

    user = find_user(db_session, email)
    assert user is not None
    user.status = STATUS_BANNED
    db_session.flush()

    with pytest.raises(HTTPException):
        current_session(token, db_session)


def test_ac012_idle_session_expires_after_the_configured_period(db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    token = login(LoginRequest(email=email, password=pw), db_session).token
    row, _ = current_session(token, db_session)

    row.last_seen_at = datetime.now(UTC) - IDLE_TIMEOUT - timedelta(minutes=1)
    db_session.commit()

    assert find_active_session(db_session, token) is None


def test_ac012_a_session_within_the_idle_period_still_works(db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    token = login(LoginRequest(email=email, password=pw), db_session).token
    row, _ = current_session(token, db_session)

    row.last_seen_at = datetime.now(UTC) - IDLE_TIMEOUT + timedelta(minutes=1)
    db_session.commit()

    assert find_active_session(db_session, token) is not None


def test_ac009_an_unknown_token_has_no_active_session(db_session: Session) -> None:
    assert find_active_session(db_session, secrets.token_urlsafe(32)) is None


def test_ac010_nonexistent_user_lookup_returns_none(db_session: Session) -> None:
    assert find_user(db_session, _email()) is None
