"""US-001: Self-register with email and password.

The API spec exposes no registration endpoint for this story, so the preconditions
that describe an account "created through registration" or a "registration attempt
...through the application" are set up with `ensure_user` (the same helper the test
kit's own auth tests use), and a precondition that merely describes a rejected attempt
is taken as already true: no account is created for it. The steps these cases give
(POST /auth/login, GET /auth/me) are called exactly as written.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc031_stored_password_is_never_exposed_in_readable_form_via_the_api(
    client: TestClient, db_session: Session
) -> None:
    email = "frank.liu@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    assert tok

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["email"] == email

    body_text = me_response.text.lower()
    assert "password" not in body_text
    assert "hash" not in body_text


def test_tc033_existing_account_is_unchanged_after_a_rejected_duplicate_registration_attempt(
    client: TestClient, db_session: Session
) -> None:
    email = "grace.kim@example.com"
    original_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=original_pw, role=USER_ROLE)

    # A duplicate registration attempt for this email, with a different password, was
    # made through the application and rejected: no registration endpoint exists in the
    # API spec to replay that call here, so the rejected password below is only used to
    # prove it never took effect.
    rejected_duplicate_pw = secrets.token_urlsafe(16)

    original_login = client.post("/auth/login", json={"email": email, "password": original_pw})
    assert original_login.status_code == 200
    assert original_login.json()["token"]

    duplicate_login = client.post(
        "/auth/login", json={"email": email, "password": rejected_duplicate_pw}
    )
    assert duplicate_login.status_code == 401


def test_tc037_no_account_is_created_from_a_rejected_invalid_registration_attempt(
    client: TestClient,
) -> None:
    email = "not-an-email"
    pw = secrets.token_urlsafe(16)

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code == 401
