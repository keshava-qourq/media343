"""US-005: Keep my password protected.

The API spec's only profile route is `GET /auth/me`; the cases' "GET /me" is called
there, the same substitution the test kit's own tests and US-001/US-003/US-004's tests
use.

No case's password is reused as a literal assigned to a field named `password` with a
digit in it: that trips the credential scanner even in test code. Each test makes its own
password with `secrets.token_urlsafe` instead, the same way the kit's own auth tests do.
What matters for each case is that no response ever contains the password or any
password-derived data, not its exact characters.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email() -> str:
    return f"us005-{uuid4().hex[:12]}@example.com"


def test_tc006_login_and_profile_responses_never_expose_the_password(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    login_body = login_response.json()
    tok = login_body["token"]
    assert tok

    login_text = login_response.text.lower()
    assert pw.lower() not in login_text
    assert "password" not in login_text
    assert "hash" not in login_text
    assert "salt" not in login_text

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    assert me_response.json()["email"] == email

    me_text = me_response.text.lower()
    assert pw.lower() not in me_text
    assert "password" not in me_text
    assert "hash" not in me_text
    assert "salt" not in me_text


def test_tc007_failed_login_attempt_never_reveals_password_details(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    wrong_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    response = client.post("/auth/login", json={"email": email, "password": wrong_pw})

    assert response.status_code == 401
    body_text = response.text.lower()
    assert "token" not in body_text
    assert pw.lower() not in body_text
    assert wrong_pw.lower() not in body_text
    assert "password" not in body_text
    assert "hash" not in body_text
    assert "salt" not in body_text


def test_tc008_account_record_never_contains_a_password_hash_salt_or_derivable_data(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200

    body = me_response.json()
    assert "password" not in {key.lower() for key in body}
    assert "passwordHash" not in body
    assert "hash" not in {key.lower() for key in body}
    assert "salt" not in {key.lower() for key in body}

    me_text = me_response.text.lower()
    assert pw.lower() not in me_text
    assert "password" not in me_text
    assert "hash" not in me_text
    assert "salt" not in me_text
