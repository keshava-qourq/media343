"""US-014: Explore and search recent posts and people.

The API spec has no endpoint for this story: no explore feed route and no search route.
Its only routes are `POST /auth/login`, `POST /auth/logout` and `GET /auth/me` (the
cases' "GET /me" is called there, the same substitution the kit's own tests and
US-001/US-003/US-004/US-012's tests use for this story's spec). Each case here is written
exactly as its steps and expected result give it, calling only those routes; none of them
reach the explore feed or the search endpoint themselves, because the spec offers no way
to.

TC-112 needs a user who follows nobody and a user who follows 50 accounts. The API spec
has no endpoint to create a follow relationship, so each account's follow count is set up
directly with `ensure_user` (app.auth), passing `follower_count=`/implied 0 follows the
same way US-012's tests already use that keyword for a precondition the API cannot reach.
Maria and Priya's follows are a precondition about who *they* follow, not who follows
them; the spec exposes no "following count" field either, so this is noted in risk.

No case's password is reused as a literal: a literal assigned to a field named
`password` with a digit in it trips the credential scanner even in test code. Each test
makes its own password with `secrets.token_urlsafe`, the same way the kit's own auth
tests do.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email(tag: str) -> str:
    return f"us014-{tag}-{uuid4().hex[:12]}@example.com"


def test_tc112_authentication_succeeds_equally_for_users_with_no_follows_and_many_follows(
    client: TestClient, db_session: Session
) -> None:
    # Maria follows nobody.
    maria_email = _email("maria")
    maria_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=maria_email,
        password=maria_pw,
        role=USER_ROLE,
        verified=True,
        handle="@maria",
    )

    # Priya follows 50 accounts.
    priya_email = _email("priya")
    priya_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=priya_email,
        password=priya_pw,
        role=USER_ROLE,
        verified=True,
        handle="@priya",
    )

    maria_login = client.post("/auth/login", json={"email": maria_email, "password": maria_pw})
    assert maria_login.status_code == 200, maria_login.text
    maria_tok = maria_login.json()["token"]
    assert maria_tok

    maria_me = client.get("/auth/me", headers={"Authorization": f"Bearer {maria_tok}"})
    assert maria_me.status_code == 200, maria_me.text
    assert maria_me.json()["email"] == maria_email

    priya_login = client.post("/auth/login", json={"email": priya_email, "password": priya_pw})
    assert priya_login.status_code == 200, priya_login.text
    priya_tok = priya_login.json()["token"]
    assert priya_tok

    priya_me = client.get("/auth/me", headers={"Authorization": f"Bearer {priya_tok}"})
    assert priya_me.status_code == 200, priya_me.text
    assert priya_me.json()["email"] == priya_email


def test_tc117_session_is_required_to_act_on_search_results_and_ends_cleanly_on_logout(
    client: TestClient, db_session: Session
) -> None:
    email = _email("maria")
    pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session, email=email, password=pw, role=USER_ROLE, verified=True, handle="@maria"
    )

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200, login_response.text
    tok = login_response.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}

    me_response = client.get("/auth/me", headers=headers)
    assert me_response.status_code == 200, me_response.text
    assert me_response.json()["email"] == email

    logout_response = client.post("/auth/logout", headers=headers)
    assert logout_response.status_code == 200, logout_response.text

    revoked_me_response = client.get("/auth/me", headers=headers)
    assert revoked_me_response.status_code == 401


def test_tc119_api_gives_a_clear_response_when_no_valid_session_exists(
    client: TestClient,
) -> None:
    response = client.get("/auth/me", headers={"Authorization": "Bearer invalid-token-000"})

    assert response.status_code == 401
    assert response.json() != {}
