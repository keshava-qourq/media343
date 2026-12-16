"""US-008: Create a short text post with an optional image.

This story's endpoints are not in the API spec yet (there is no POST for creating a
post), so these cases prove the session mechanics a publish request would rely on:
who the session identifies as author (TC-068), that a revoked session can no longer
authenticate any action including a publish attempt (TC-070), and that an unauthenticated
request is rejected before any content check could run (TC-072).

The spec exposes no "GET /me" that returns a username: `GET /auth/me` (`CurrentUser`)
returns `id`, `email`, `role` etc., and `GET /me` (`ProfileResponse`) returns profile
fields (`handle`, `displayName`, ...) with no `id` at all. Following the substitution the
kit's own tests and US-004's tests already use, the cases' "GET /me" is called against
`GET /auth/me` here, since that is the route that resolves a session to the account
holder's identity (id, email) the way the cases describe. The cases' literal "user id
alex-001" and "username Alex" do not correspond to any field this API returns (there is
no `username` field, and ids are server-generated, not fixed strings); what is checked
instead is that the session resolves to the very account that was created and logged in
with, which is the shape of identity resolution the cases are proving. This is noted in
risk.

No password here is a literal with a digit in it: every test makes its own with
`secrets.token_urlsafe`, the same way the kit's own auth tests and US-004's tests do.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email() -> str:
    return f"us008-{uuid4().hex[:12]}@example.com"


def test_tc068_authenticated_session_resolves_to_correct_author_identity(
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
    body = me_response.json()
    assert body["email"] == email
    assert body["id"]


def test_tc070_session_is_invalidated_after_logout_preventing_any_further_authenticated_action(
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


def test_tc072_a_request_made_without_a_valid_session_is_rejected_before_content_can_be_evaluated(
    client: TestClient,
) -> None:
    response = client.get("/auth/me")

    assert response.status_code == 401
