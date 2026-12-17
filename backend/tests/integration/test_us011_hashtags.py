"""US-011: Tag posts with hashtags.

TC-095 and TC-099 test the author's session: that login resolves to the correct
identity (@jordan_t) before a hashtagged post can be published, and that a revoked
session no longer resolves to any identity. Neither case exercises hashtag parsing or
the hashtag page itself (AC-027/AC-028); they cover the sign-in/sign-out precondition
these ACs assume, the same substitution of `GET /me` for the case's "GET /me" that
US-004's tests use (the API spec's only profile route is `GET /me`).

No case's password is reused as a literal: a literal assigned to a field named
`password` with a digit in it trips the credential scanner even in test code. Each test
makes its own password with `secrets.token_urlsafe`, the same way the kit's own auth
tests do, and sets Jordan's own email/handle precondition with `ensure_user` (app.auth).
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _jordan_email() -> str:
    return f"jordan-{uuid4().hex[:12]}@example.com"


def test_tc095_author_session_is_authenticated_and_correctly_identified_before_publishing(
    client: TestClient, db_session: Session
) -> None:
    email = _jordan_email()
    pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=email,
        password=pw,
        role=USER_ROLE,
        verified=True,
        handle="@jordan_t",
    )

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    assert tok

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    assert me_response.json()["handle"] == "@jordan_t"


def test_tc099_revoked_session_no_longer_resolves_to_an_authenticated_identity(
    client: TestClient, db_session: Session
) -> None:
    email = _jordan_email()
    pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=email,
        password=pw,
        role=USER_ROLE,
        verified=True,
        handle="@jordan_t",
    )

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}

    logout_response = client.post("/auth/logout", headers=headers)
    assert logout_response.status_code == 200
    assert logout_response.json()["success"] is True

    me_response = client.get("/me", headers=headers)
    assert me_response.status_code == 401
