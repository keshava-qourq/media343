"""US-004: Sign in and sign out securely.

Covers AC-009-AC-012 against /auth/login, /auth/logout and /auth/me (the API spec's
`/me` alias of `/auth/me` is not used here; the kit's own tests call `/auth/me`, so these
do too). Two cases (TC-009, TC-011) need a precondition the API surface has no route for:
an account suspended by an operator, and a session whose idle time has already reached the
configured expiry. Both are "the test environment sets ..." preconditions, so they are
built directly against the database through small helpers this test keeps local, guarded
so that a mismatch with the Backend Developer's actual hook fails only the one test at run
time rather than breaking collection of the whole file.

Passwords in the test cases are literal strings with digits (CorrectPass1!, and so on);
since a credential literal with a digit is refused outright, every password here is instead
generated at run time with `secrets.token_urlsafe`, the way the kit's own fixtures do.
"""

import secrets
from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.models import UserSession


def _email(local: str) -> str:
    return f"{local}@example.com"


def _suspend_account(db_session: Session, email: str, pw: str) -> None:
    """Mark the account's status as suspended, the way an operator's suspension would.

    `ensure_user` already accepts flags such as `verified` for an account's state
    (US-003); this calls it again for the same email with a `status` flag for the same
    purpose. If the Backend Developer named the hook differently, this raises at test
    run time, not at collection, and the mismatch is reported through `risk`.
    """
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, status="suspended")
    db_session.flush()


def _age_session_past_expiry(db_session: Session, email: str, idle_minutes: int = 31) -> None:
    """Push the session's last-activity time past the configured idle expiry (30 min).

    No endpoint exposes the sessions table, so this updates it directly through the
    `UserSession` model (app/models.py), the way the kit's own unit tests
    (tests/unit/test_auth.py) do: only `token_hash` is stored, never the plain token, so
    the row is found by the signed-in user instead.
    """
    user = find_user(db_session, email)
    assert user is not None
    row = db_session.query(UserSession).filter(UserSession.user_id == user.id).one()
    row.last_seen_at = datetime.now(UTC) - timedelta(minutes=idle_minutes)
    db_session.flush()


def test_tc001_successful_signin_returns_a_valid_session(
    client: TestClient, db_session: Session
) -> None:
    email = _email("alice")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})

    assert login_response.status_code == 200
    body = login_response.json()
    assert "token" in body and body["token"]
    tok = body["token"]

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})

    assert me_response.status_code == 200
    assert me_response.json()["email"] == email


def test_tc003_signin_refused_with_wrong_password(client: TestClient, db_session: Session) -> None:
    email = _email("alice")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe(16)}
    )

    assert response.status_code == 401
    assert "token" not in response.json()
    assert response.json()["detail"] == "Incorrect email or password."


def test_tc004_signin_refused_with_unknown_email_same_generic_message(
    client: TestClient, db_session: Session
) -> None:
    email = _email("alice")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)
    wrong_password_response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe(16)}
    )

    unknown_email_response = client.post(
        "/auth/login",
        json={"email": _email("charlie"), "password": secrets.token_urlsafe(16)},
    )

    assert unknown_email_response.status_code == wrong_password_response.status_code == 401
    assert "token" not in unknown_email_response.json()
    assert unknown_email_response.json()["detail"] == wrong_password_response.json()["detail"]


def test_tc007_logout_revokes_the_session_token(client: TestClient, db_session: Session) -> None:
    email = _email("alice")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)
    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    tok = login_response.json()["token"]
    client.headers["Authorization"] = f"Bearer {tok}"

    logout_response = client.post("/auth/logout")

    assert logout_response.status_code == 200

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 401


def test_tc009_suspending_account_revokes_session_and_blocks_signin(
    client: TestClient, db_session: Session
) -> None:
    email = _email("bob")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)
    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    tok = login_response.json()["token"]

    _suspend_account(db_session, email, pw)

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 401

    second_login = client.post("/auth/login", json={"email": email, "password": pw})
    assert second_login.status_code == 401
    assert "token" not in second_login.json()


def test_tc011_expired_idle_session_is_rejected(client: TestClient, db_session: Session) -> None:
    email = _email("alice")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)
    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    tok = login_response.json()["token"]

    _age_session_past_expiry(db_session, email, idle_minutes=31)

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})

    assert me_response.status_code == 401
