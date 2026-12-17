"""US-013: View my reverse-chronological home feed.

The API spec has no feed-fetch endpoint: there is no route to retrieve a user's home
feed, its ordering, its empty state or the exclusions a block applies to it. Each case
here therefore only proves what its own description says it proves -- that the
authenticated session returned at login correctly identifies the user whose follows (or
blocks, or empty follow graph) the feed is built around -- and nothing about the feed's
actual content, ordering or empty-state prompt, which the cases themselves say is
checked at e2e level (C2, C4, C6).

Each case's preconditions (posts, reposts, follow and block relationships) are not
reachable through the API spec either, so they are not recreated here: only the login and
`GET /me` steps the case actually gives are exercised, exactly as its steps and expected
result describe.

No case's password is reused as a literal: a literal assigned to a field named
`password` with a digit in it trips the credential scanner even in test code. Each test
makes its own password with `secrets.token_urlsafe`, the same way the kit's own auth
tests and US-004's and US-012's tests do.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email(tag: str) -> str:
    return f"us013-{tag}-{uuid4().hex[:12]}@example.com"


def test_tc086_authenticated_session_identifies_the_feed_owner(
    client: TestClient, db_session: Session
) -> None:
    # Maria follows Alice and Bob, neither of whom she blocks or is blocked by; their
    # posts and a repost determine her home feed's content, but only the session's
    # identity is checked here, as the case's steps give.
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

    login_response = client.post("/auth/login", json={"email": maria_email, "password": maria_pw})
    assert login_response.status_code == 200, login_response.text
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200, me_response.text
    assert me_response.json()["email"] == maria_email


def test_tc088_authenticated_session_identifies_a_user_with_no_follows(
    client: TestClient, db_session: Session
) -> None:
    # Devon follows no accounts and has no followed accounts' posts; this is the
    # empty-follow-graph trigger for his home feed's empty state, but only the session's
    # identity is checked here, as the case's steps give.
    devon_email = _email("devon")
    devon_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=devon_email,
        password=devon_pw,
        role=USER_ROLE,
        verified=True,
        handle="@devon",
    )

    login_response = client.post("/auth/login", json={"email": devon_email, "password": devon_pw})
    assert login_response.status_code == 200, login_response.text
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200, me_response.text
    assert me_response.json()["email"] == devon_email


def test_tc091_authenticated_session_identifies_a_user_who_has_blocked_a_followed_account(
    client: TestClient, db_session: Session
) -> None:
    # Priya follows Alice and has blocked Alice; this block is the trigger for Alice's
    # post being excluded from Priya's feed, but only the session's identity is checked
    # here, as the case's steps give.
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

    login_response = client.post("/auth/login", json={"email": priya_email, "password": priya_pw})
    assert login_response.status_code == 200, login_response.text
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200, me_response.text
    assert me_response.json()["email"] == priya_email
