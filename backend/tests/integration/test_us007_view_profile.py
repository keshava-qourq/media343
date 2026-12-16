"""US-007: View another user's public profile.

The API spec gives only `GET /me` for this story (`ProfileResponse`'s docstring notes it
"only ever returns the signed-in user's own profile"): there is no endpoint to fetch
another user's profile or posts, and no endpoint to list or create posts at all. So every
case here, like US-006's, sets up its precondition profile state directly with
`ensure_user` (app.auth), passing `handle=`, `display_name=`, `bio=`, `avatar_url=`,
`follower_count=` and `following_count=` the same way US-006's tests already pass those
keywords and US-004's tests pass `suspended=`/`banned=` for preconditions the API cannot
reach. If `ensure_user` does not yet accept these keywords, that is a backend-side gap,
not a change to how the case is tested.

TC-049 is explicitly scoped by its own description to field completeness at the data
level ("actual cross-user viewing is proven in the e2e case C4"), and TC-054 likewise to
the API-level half of NFR-006 ("the display-level hiding of posts and interactions is
proven in the e2e cases C6 and C7"). Both cases are tested exactly as written, at the
`GET /me` level, and nothing beyond that is asserted.

A block between two users is likewise something no endpoint in the spec can create yet.
Following the same approach, each test that needs "Sam has blocked Mia" passes
`blocked_emails=[mia_email]` to `ensure_user` when creating Sam, naming the other party
by the email identifier the kit's tests already key users on (rather than by handle,
which is set up in the same call and so is not yet guaranteed to exist on the other
row). If `ensure_user` does not yet accept `blocked_emails`, that is likewise a
backend-side gap, not a change to how the case is tested.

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
    return f"us007-{tag}-{uuid4().hex[:12]}@example.com"


def test_tc049_profile_data_available_via_the_api_contains_every_field_a_public_profile_must_show(
    client: TestClient, db_session: Session
) -> None:
    email = _email("mia")
    pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=email,
        password=pw,
        role=USER_ROLE,
        verified=True,
        handle="@mia_art",
        display_name="Mia Rossi",
        bio="Digital artist & coffee lover",
        avatar_url="https://cdn.example.com/avatars/avatar-mia.png",
        follower_count=120,
        following_count=85,
    )

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["handle"] == "@mia_art"
    assert body["displayName"] == "Mia Rossi"
    assert body["bio"] == "Digital artist & coffee lover"
    assert body["avatarUrl"] is not None
    assert "avatar-mia.png" in body["avatarUrl"]
    assert body["followerCount"] == 120
    assert body["followingCount"] == 85


def test_tc050_profile_data_cannot_be_fetched_without_a_valid_session(client: TestClient) -> None:
    me_response = client.get("/me")
    assert me_response.status_code == 401


def test_tc053_a_block_does_not_lock_a_user_out_of_their_own_profile_data(
    client: TestClient, db_session: Session
) -> None:
    mia_email = _email("mia")
    mia_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=mia_email,
        password=mia_pw,
        role=USER_ROLE,
        verified=True,
        handle="@mia_art",
        display_name="Mia Rossi",
    )

    sam_email = _email("sam")
    sam_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=sam_email,
        password=sam_pw,
        role=USER_ROLE,
        verified=True,
        handle="@sam_writes",
        display_name="Sam Carter",
        bio="Writer of things",
        avatar_url="https://cdn.example.com/avatars/avatar-sam.png",
        follower_count=42,
        following_count=17,
        blocked_emails=[mia_email],
    )

    login_response = client.post("/auth/login", json={"email": sam_email, "password": sam_pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["handle"] == "@sam_writes"
    assert body["displayName"] == "Sam Carter"
    assert body["bio"] == "Writer of things"
    assert body["avatarUrl"] is not None
    assert "avatar-sam.png" in body["avatarUrl"]
    assert body["followerCount"] == 42
    assert body["followingCount"] == 17


def test_tc054_each_blocked_users_own_profile_data_stays_isolated_from_the_other_party_at_the_api_level(
    client: TestClient, db_session: Session
) -> None:
    mia_email = _email("mia")
    mia_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=mia_email,
        password=mia_pw,
        role=USER_ROLE,
        verified=True,
        handle="@mia_art",
        display_name="Mia Rossi",
        bio="Digital artist & coffee lover",
    )

    sam_email = _email("sam")
    sam_pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=sam_email,
        password=sam_pw,
        role=USER_ROLE,
        verified=True,
        handle="@sam_writes",
        display_name="Sam Carter",
        bio="Writer of things",
        blocked_emails=[mia_email],
    )

    sam_login = client.post("/auth/login", json={"email": sam_email, "password": sam_pw})
    assert sam_login.status_code == 200
    sam_tok = sam_login.json()["token"]

    sam_me = client.get("/me", headers={"Authorization": f"Bearer {sam_tok}"})
    assert sam_me.status_code == 200
    sam_body = sam_me.json()
    assert sam_body["handle"] == "@sam_writes"
    assert sam_body["displayName"] == "Sam Carter"
    assert sam_body["bio"] == "Writer of things"
    assert sam_body["handle"] != "@mia_art"
    assert sam_body["displayName"] != "Mia Rossi"
    assert sam_body["bio"] != "Digital artist & coffee lover"

    mia_login = client.post("/auth/login", json={"email": mia_email, "password": mia_pw})
    assert mia_login.status_code == 200
    mia_tok = mia_login.json()["token"]

    mia_me = client.get("/me", headers={"Authorization": f"Bearer {mia_tok}"})
    assert mia_me.status_code == 200
    mia_body = mia_me.json()
    assert mia_body["handle"] == "@mia_art"
    assert mia_body["displayName"] == "Mia Rossi"
    assert mia_body["bio"] == "Digital artist & coffee lover"
    assert mia_body["handle"] != "@sam_writes"
    assert mia_body["displayName"] != "Sam Carter"
    assert mia_body["bio"] != "Writer of things"
