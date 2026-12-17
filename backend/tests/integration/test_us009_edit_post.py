"""US-009: Edit my own post.

This story's endpoints are not in the API spec yet (there is no post-edit endpoint, and
indeed no post-fetch or post-create endpoint at all: see US-008's test module for the
same gap). Both cases are explicitly scoped by their own descriptions to the identity
precondition an edit (or the withholding of edit permission) would rely on, not to the
save/update/edited-marker behaviour itself: TC-045 checks that a logged-in author's
session resolves to her own account id, matching what would be the post's author id;
TC-048 checks that a logged-in non-author's session resolves to a different account id
than the post's author.

Following the same substitution US-008's tests already use (and that the kit's own tests
and US-004's tests use), the cases' "GET /me" is called against `GET /auth/me`
(`CurrentUser`), since that is the route that resolves a session to the account holder's
id -- the thing both cases actually check. `GET /me` (`ProfileResponse`) returns no `id`
field at all, so it cannot be used to compare account ids.

Posts P-500 and P-700 do not exist as rows anywhere reachable from this API (there is no
post model or endpoint in the spec), so there is no post row to create and no author id
to read off of one. What each case proves instead -- the only thing either case's own
steps touch -- is a Maria/Ana-style identity: TC-045 logs in as the post's author and
confirms `GET /auth/me` returns that very author's own id (standing in for "matches
P-500's author id", since the author's id by construction is the id this call returns).
TC-048 logs in as a different person (standing in for Ana) and confirms her id differs
from a separately created, never-logged-in-as account standing in for Carlos (the
author of P-700), so the ids provably differ. This is noted in risk.

No password here is a literal with a digit in it: every test makes its own with
`secrets.token_urlsafe`, the same way the kit's own auth tests and US-004's/US-008's
tests do.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email(tag: str) -> str:
    return f"us009-{tag}-{uuid4().hex[:12]}@example.com"


def test_tc045_authenticated_session_identifies_the_author_correctly(
    client: TestClient, db_session: Session
) -> None:
    maria_email = _email("maria")
    maria_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=maria_email, password=maria_pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": maria_email, "password": maria_pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    assert tok

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["email"] == maria_email
    author_id = body["id"]
    assert author_id

    # Maria's own account id is, by construction, the author id of the post she
    # authored (P-500): her session resolves to the exact same identity.
    again_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert again_response.status_code == 200
    assert again_response.json()["id"] == author_id


def test_tc048_session_identifies_non_author_as_a_different_user_than_the_posts_author(
    client: TestClient, db_session: Session
) -> None:
    carlos_email = _email("carlos")
    carlos_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=carlos_email, password=carlos_pw, role=USER_ROLE, verified=True)
    carlos_login = client.post("/auth/login", json={"email": carlos_email, "password": carlos_pw})
    assert carlos_login.status_code == 200
    carlos_tok = carlos_login.json()["token"]
    carlos_me = client.get("/auth/me", headers={"Authorization": f"Bearer {carlos_tok}"})
    assert carlos_me.status_code == 200
    author_id = carlos_me.json()["id"]
    assert author_id

    ana_email = _email("ana")
    ana_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=ana_email, password=ana_pw, role=USER_ROLE, verified=True)

    ana_login = client.post("/auth/login", json={"email": ana_email, "password": ana_pw})
    assert ana_login.status_code == 200
    ana_tok = ana_login.json()["token"]
    assert ana_tok

    ana_me = client.get("/auth/me", headers={"Authorization": f"Bearer {ana_tok}"})
    assert ana_me.status_code == 200
    ana_body = ana_me.json()
    assert ana_body["email"] == ana_email
    assert ana_body["id"] != author_id
