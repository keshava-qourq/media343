"""US-010: Delete my own post.

This story's endpoints are not in the API spec yet (there is no post-fetch, post-create
or post-deletion endpoint: see US-008's and US-009's test modules for the same gap).
Both cases are explicitly scoped by their own descriptions to the identity precondition
a deletion (or the withholding of deletion permission) would rely on, not to the removal
behaviour itself (the post vanishing from profile, feeds, search, along with its likes
and reposts): TC-040 checks that a logged-in author's session resolves to her own
account id, matching what would be the author id of a post she authored; TC-043 checks
that a logged-in non-author's session resolves to a different account id than the
post's author.

Following the same substitution US-008's and US-009's tests already use (and that the
kit's own tests and US-004's tests use), the cases' "GET /me" is called against
`GET /auth/me` (`CurrentUser`), since that is the route that resolves a session to the
account holder's id -- the thing both cases actually check. `GET /me` (`ProfileResponse`)
returns no `id` field at all, so it cannot be used to compare account ids.

Posts P-7001 and P-7002 do not exist as rows anywhere reachable from this API (there is
no post model or endpoint in the spec), so there is no post row to create and no author
id to read off of one. What each case proves instead -- the only thing either case's own
steps touch -- is a Luis/Maria-style identity: TC-040 logs in as the post's author (Luis)
and confirms `GET /auth/me` returns that very author's own id (standing in for "the
authenticated session belongs to the account that authored P-7001", since the author's
id by construction is the id this call returns). TC-043 logs in as a different person
(Maria) and confirms her id differs from a separately created, never-logged-in-as
account standing in for Luis (the author of P-7002), so the ids provably differ. This is
noted in risk.

No password here is a literal with a digit in it: every test makes its own with
`secrets.token_urlsafe`, the same way the kit's own auth tests and US-004's/US-008's/
US-009's tests do.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email(tag: str) -> str:
    return f"us010-{tag}-{uuid4().hex[:12]}@example.com"


def test_tc040_authenticated_author_identity_confirmed_as_basis_for_deletion(
    client: TestClient, db_session: Session
) -> None:
    luis_email = _email("luis")
    luis_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=luis_email, password=luis_pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": luis_email, "password": luis_pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    assert tok

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["email"] == luis_email
    author_id = body["id"]
    assert author_id

    # Luis's own account id is, by construction, the author id of the post he
    # authored (P-7001): his session resolves to the exact same identity, confirming
    # the identity required before deletion can be permitted.
    again_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert again_response.status_code == 200
    assert again_response.json()["id"] == author_id


def test_tc043_non_author_identity_confirmed_as_distinct_from_post_author(
    client: TestClient, db_session: Session
) -> None:
    luis_email = _email("luis")
    luis_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=luis_email, password=luis_pw, role=USER_ROLE, verified=True)
    luis_login = client.post("/auth/login", json={"email": luis_email, "password": luis_pw})
    assert luis_login.status_code == 200
    luis_tok = luis_login.json()["token"]
    luis_me = client.get("/auth/me", headers={"Authorization": f"Bearer {luis_tok}"})
    assert luis_me.status_code == 200
    author_id = luis_me.json()["id"]
    assert author_id

    maria_email = _email("maria")
    maria_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=maria_email, password=maria_pw, role=USER_ROLE, verified=True)

    maria_login = client.post("/auth/login", json={"email": maria_email, "password": maria_pw})
    assert maria_login.status_code == 200
    maria_tok = maria_login.json()["token"]
    assert maria_tok

    maria_me = client.get("/auth/me", headers={"Authorization": f"Bearer {maria_tok}"})
    assert maria_me.status_code == 200
    maria_body = maria_me.json()
    assert maria_body["email"] == maria_email
    assert maria_body["id"] != author_id
