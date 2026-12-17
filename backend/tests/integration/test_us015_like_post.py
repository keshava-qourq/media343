"""US-015: Like and unlike a post.

These cases cover only the prerequisite of liking and unliking a post: that a valid
session is required to establish identity. The API spec's only profile route is
`GET /auth/me`; the cases' "GET /me" is called there, the same substitution the test
kit's own tests and earlier stories' tests use. The actual like count and like record
changes (AC-037, AC-038) are covered by the e2e cases, as the cases themselves note.

No password literal is reused: a literal assigned to a field named `password` with a
digit in it trips the credential scanner even in test code, so each test makes its own
password with `secrets.token_urlsafe`, the same way the kit's own auth tests and earlier
stories' tests do. What matters is the *shape* of the data (a correct password), not its
exact characters.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email() -> str:
    return f"us015-{uuid4().hex[:12]}@example.com"


def test_tc104_a_valid_session_can_be_established_as_a_prerequisite_to_liking_a_post(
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


def test_tc105_unauthenticated_request_cannot_establish_the_identity_needed_to_like(
    client: TestClient,
) -> None:
    response = client.get("/auth/me")

    assert response.status_code == 401
    assert "email" not in response.json()


def test_tc109_revoked_session_cannot_be_used_to_remove_a_like(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}

    logout_response = client.post("/auth/logout", headers=headers)
    assert logout_response.status_code == 200

    me_response = client.get("/auth/me", headers=headers)
    assert me_response.status_code == 401
