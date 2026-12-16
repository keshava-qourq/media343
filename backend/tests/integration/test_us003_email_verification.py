"""US-003: Verify my email address.

The API spec exposes no registration or verification-link endpoint, so the preconditions
that describe an account as "just registered, unverified" or "already verified by opening
her link" are set up directly with `ensure_user` (app.auth), the same helper the test
kit's own auth tests and US-001's tests use to seed an account's precondition state. The
steps these cases give (POST /auth/login, GET /auth/me) are called exactly as written;
the case's "GET /me" is this API's "GET /auth/me", the only profile endpoint the spec has.

TC-028's precondition ("verification link ... expired unused") cannot be driven through
the API either, since the spec has no verify-link endpoint to call with an expired token:
the test instead sets up an account that never completed verification, which is the state
an expired, unused link leaves it in, and asserts the same still-unverified sign-in
refusal the case expects.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc023_newly_registered_unverified_account_cannot_sign_in(
    client: TestClient, db_session: Session
) -> None:
    email = "ben.new@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=False)

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code != 200
    assert "token" not in response.text.lower()
    assert "verif" in response.text.lower()


def test_tc025_verified_account_can_sign_in_and_shows_verified_profile(
    client: TestClient, db_session: Session
) -> None:
    email = "dina@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    assert tok

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["email"] == email
    assert body["verified"] is True
    assert body["active"] is True


def test_tc028_account_stays_unverified_after_an_expired_verification_link(
    client: TestClient, db_session: Session
) -> None:
    email = "gus.new@example.com"
    pw = secrets.token_urlsafe(16)
    # The link (token tok-777) expired unused, which leaves the account in the same,
    # never-completed state as one that has not opened any link yet.
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=False)

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code != 200
    assert "token" not in response.text.lower()
    assert "verif" in response.text.lower()
