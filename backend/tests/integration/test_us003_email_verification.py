"""US-003: Verify my email address.

This story's architecture defines no verification-link endpoint in the API spec yet (the
link is opened through a page outside this test kit's reach, and AC-006's background email
send is covered by NFR-008 elsewhere): these cases exercise only /auth/login and /auth/me,
the surface the spec gives. Each test builds its precondition account directly through the
kit's `ensure_user` helper, with `verified` set the way the account's verification history
(never opened, opened, or opened too late) would have left it, so the test is
self-contained and does not rely on another test or a real email having been sent.
"""

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc033_signin_refused_before_account_is_verified(
    client: TestClient, db_session: Session
) -> None:
    email = "mia@example.com"
    password = "Str0ngPass!1"
    # A new account whose verification link has not been opened.
    ensure_user(db_session, email=email, password=password, role=USER_ROLE, verified=False)

    response = client.post("/auth/login", json={"email": email, "password": password})

    assert response.status_code in (401, 403)
    assert "verif" in response.text.lower()
    assert "token" not in response.json()


def test_tc034_verified_account_can_signin_and_retrieve_profile(
    client: TestClient, db_session: Session
) -> None:
    email = "priya@example.com"
    password = "Str0ngPass!1"
    # The account's verification link (token tok-PRIYA-001) has already been opened,
    # marking the account verified.
    ensure_user(db_session, email=email, password=password, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": password})

    assert login_response.status_code == 200
    token = login_response.json()["token"]

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert me_response.status_code == 200
    body = me_response.json()
    assert body["email"] == email
    assert body["verified"] is True


def test_tc036_expired_link_leaves_account_unverified_and_signin_blocked(
    client: TestClient, db_session: Session
) -> None:
    email = "omar@example.com"
    password = "Str0ngPass!1"
    # The verification link (token tok-OMAR-002) expired before it was opened: it never
    # verified the account, so this precondition is indistinguishable, at the API, from a
    # link that was simply never opened.
    ensure_user(db_session, email=email, password=password, role=USER_ROLE, verified=False)

    response = client.post("/auth/login", json={"email": email, "password": password})

    assert response.status_code in (401, 403)
    assert "verif" in response.text.lower()
    assert "token" not in response.json()
