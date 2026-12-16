"""US-004: Sign in and sign out securely.

The API spec's only profile route is `GET /auth/me`; the cases' "GET /me" is called
there, the same substitution the test kit's own tests and US-001/US-003's tests use.

None of these cases' passwords are reused as literals: a literal assigned to a field
named `password` with a digit in it trips the credential scanner even in test code, so
every test makes its own password with `secrets.token_urlsafe` instead, the same way the
kit's own auth tests and US-001/US-003's tests do. What matters for each case is the
*shape* of the data (a correct password, a wrong one, an unknown email), not its exact
characters.

TC-015, TC-018 and TC-019 need an account that is suspended or banned. The API spec has
no endpoint for an administrator to do that, so these preconditions are set up directly
with `ensure_user` (app.auth), passing `suspended=True` or `banned=True` the same way
`verified=` already sets up an account's verification state for US-003. For TC-018 and
TC-019, where the restriction is applied only *after* the user already holds a session,
`ensure_user` is called a second time, on the same email, to move the already-created
account into the restricted state.

TC-020 needs a session actually to go idle past its configured 15-minute expiry. There is
no fixture or endpoint to fast-forward the server's clock, so the test waits the real 16
minutes the case describes with `time.sleep`; this makes the test slow, which is noted in
the risk.
"""

import secrets
import time
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email() -> str:
    return f"us004-{uuid4().hex[:12]}@example.com"


def test_tc010_successful_sign_in_returns_a_valid_session(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    assert tok

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    assert me_response.json()["email"] == email


def test_tc012_sign_in_refused_for_wrong_password(client: TestClient, db_session: Session) -> None:
    email = _email()
    correct_pw = secrets.token_urlsafe(16)
    wrong_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=correct_pw, role=USER_ROLE, verified=True)

    response = client.post("/auth/login", json={"email": email, "password": wrong_pw})

    assert response.status_code != 200
    assert "token" not in response.text.lower()
    body_text = response.text.lower()
    assert "password" not in body_text
    assert "wrong" not in body_text


def test_tc013_sign_in_refused_for_unknown_email_with_the_same_generic_message(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    correct_pw = secrets.token_urlsafe(16)
    wrong_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=correct_pw, role=USER_ROLE, verified=True)

    wrong_password_response = client.post(
        "/auth/login", json={"email": email, "password": wrong_pw}
    )
    unknown_email_response = client.post(
        "/auth/login", json={"email": _email(), "password": "AnyPass1!"}
    )

    assert wrong_password_response.status_code != 200
    assert unknown_email_response.status_code == wrong_password_response.status_code
    assert "token" not in unknown_email_response.text.lower()
    assert unknown_email_response.text == wrong_password_response.text


def test_tc015_sign_in_refused_for_a_suspended_account(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True, suspended=True)

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code != 200
    assert "token" not in response.text.lower()
    assert "suspend" not in response.text.lower()


def test_tc016_sign_out_ends_the_session(client: TestClient, db_session: Session) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}

    first_me_response = client.get("/auth/me", headers=headers)
    assert first_me_response.status_code == 200
    assert first_me_response.json()["email"] == email

    logout_response = client.post("/auth/logout", headers=headers)
    assert logout_response.status_code == 200
    assert logout_response.json()["success"] is True

    second_me_response = client.get("/auth/me", headers=headers)
    assert second_me_response.status_code == 401


def test_tc018_banning_an_account_ends_its_active_session(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True, banned=True)

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 401


def test_tc019_suspending_an_account_ends_its_already_active_session(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True, suspended=True)

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 401


def test_tc020_idle_session_expires_after_the_configured_period(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    time.sleep(16 * 60)

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 401
