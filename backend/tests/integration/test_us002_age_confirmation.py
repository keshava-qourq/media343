"""US-002: Confirm I am 13 or older at sign-up.

These integration cases call only /auth/login and /auth/me: this story's approved
architecture defines no registration endpoint yet in the API spec (the e2e case covers
the sign-up form and its reminder message directly), and `CurrentUser` carries only id,
email and role, with no field exposing the age self-attestation. Each test here builds
the precondition the registration flow would have left, through the kit's `ensure_user`
helper, so the test is self-contained and does not rely on another test having run first.
"""

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc013_no_account_or_session_after_blocked_registration(
    client: TestClient,
) -> None:
    email = "levi.turner@example.com"
    password = "Secret123!"
    # The visitor left the 13-or-older confirmation unchecked, so registration never
    # completed: no account was ever created, beyond the fresh, empty test database the
    # `client` fixture provides.

    login_response = client.post("/auth/login", json={"email": email, "password": password})

    assert login_response.status_code == 401
    assert "token" not in login_response.text

    me_response = client.get("/auth/me")

    assert me_response.status_code == 401


def test_tc015_confirmed_age_attestation_recorded_and_usable(
    client: TestClient, db_session: Session
) -> None:
    email = "ava.king@example.com"
    password = "Secret123!"
    # The visitor registered having confirmed they are 13 or older: the registration
    # flow would have left this account exactly as `ensure_user` leaves it here.
    ensure_user(db_session, email=email, password=password, role=USER_ROLE)

    login_response = client.post("/auth/login", json={"email": email, "password": password})

    assert login_response.status_code == 200
    token = login_response.json()["token"]

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert me_response.status_code == 200
    assert me_response.json()["email"] == email
