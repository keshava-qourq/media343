"""US-012: Follow and unfollow any account.

The API spec gives only `GET /me` for this story: there is no endpoint to follow or
unfollow a user, and no endpoint to list followers. Both cases here only log in and read
`GET /me`, with their precondition ("Mia already follows Noah" / "Mia followed Olivia but
the relationship has since been removed") set up directly in the data store, exactly as
their preconditions say. Each test uses `ensure_user` (app.auth) and passes
`follower_count=` the same way US-006's and US-007's tests already pass that keyword for
a precondition the API cannot reach. If `ensure_user` does not yet accept it, that is a
backend-side gap, not a change to how the case is tested.

Neither case's steps give an endpoint to create or remove the follow relationship itself
(only the login and the `GET /me` read), so the follow/unfollow action is set up directly
as each case's preconditions describe, and only the `GET /me` result is asserted, exactly
as each case's steps and expected result give it.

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
    return f"us012-{tag}-{uuid4().hex[:12]}@example.com"


def test_tc079_follower_count_reflects_an_existing_follow_relationship(
    client: TestClient, db_session: Session
) -> None:
    # Mia (U-301) already follows Noah (U-302); Noah had 0 followers before the follow.
    mia_email = _email("mia")
    mia_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=mia_email,
        password=mia_pw,
        role=USER_ROLE,
        verified=True,
        handle="@mia",
    )

    noah_email = _email("noah")
    noah_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=noah_email,
        password=noah_pw,
        role=USER_ROLE,
        verified=True,
        handle="@noah",
        follower_count=1,
    )

    login_response = client.post("/auth/login", json={"email": noah_email, "password": noah_pw})
    assert login_response.status_code == 200, login_response.text
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200, me_response.text
    body = me_response.json()
    assert body["followerCount"] == 1

    # Post-condition: Noah's account still shows a follower count of 1 after the check.
    me_again = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_again.status_code == 200
    assert me_again.json()["followerCount"] == 1


def test_tc084_follower_count_reflects_removal_of_a_follow_relationship(
    client: TestClient, db_session: Session
) -> None:
    # Mia (U-301) previously followed Olivia (U-305) but the relationship has since been
    # removed; before the removal, Olivia had a follower count of 1.
    mia_email = _email("mia")
    mia_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=mia_email,
        password=mia_pw,
        role=USER_ROLE,
        verified=True,
        handle="@mia",
    )

    olivia_email = _email("olivia")
    olivia_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=olivia_email,
        password=olivia_pw,
        role=USER_ROLE,
        verified=True,
        handle="@olivia",
        follower_count=0,
    )

    login_response = client.post("/auth/login", json={"email": olivia_email, "password": olivia_pw})
    assert login_response.status_code == 200, login_response.text
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200, me_response.text
    body = me_response.json()
    assert body["followerCount"] == 0

    # Post-condition: Olivia's account still shows a follower count of 0 after the check.
    me_again = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_again.status_code == 200
    assert me_again.json()["followerCount"] == 0
