"""US-007: View another user's public profile.

Covers AC-018 and AC-019 against GET /me, the only profile endpoint this story's API
surface exposes: the approved architecture has no endpoint to fetch another user's
profile, so both test cases use the current user's own record as the proxy their
descriptions call for. Preconditions that have no save/block endpoint in the API spec
(a saved profile with follower/following counts, a seeded block relationship) are built
directly against the account rows, the way test_us006_profile.py builds its own
preconditions through `find_user` and a direct attribute set.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user


def _email(local: str) -> str:
    return f"{local}@example.com"


def _sign_in(client: TestClient, db_session: Session, email: str, pw: str) -> str:
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)
    response = client.post("/auth/login", json={"email": email, "password": pw})
    assert response.status_code == 200, response.text
    tok = response.json()["token"]
    db_session.flush()
    return tok


def _save_profile(
    db_session: Session,
    email: str,
    *,
    handle: str | None = None,
    display_name: str | None = None,
    bio: str | None = None,
    avatar_storage_key: str | None = None,
    avatar_url: str | None = None,
    follower_count: int | None = None,
    following_count: int | None = None,
) -> None:
    """Set the saved profile fields directly on the account row (no save endpoint exists yet).

    If the Backend Developer named these fields differently on the user row, this raises
    at test run time, not at collection; the mismatch is reported through `risk`.
    """
    user = find_user(db_session, email)
    assert user is not None
    if handle is not None:
        user.handle = handle
    if display_name is not None:
        user.display_name = display_name
    if bio is not None:
        user.bio = bio
    if avatar_storage_key is not None:
        user.avatar_storage_key = avatar_storage_key
    if avatar_url is not None:
        user.avatar_url = avatar_url
    if follower_count is not None:
        user.follower_count = follower_count
    if following_count is not None:
        user.following_count = following_count
    db_session.flush()


def test_tc045_authenticated_users_profile_data_contains_required_public_fields(
    client: TestClient, db_session: Session
) -> None:
    email = _email("maria")
    pw = secrets.token_urlsafe(16)
    tok = _sign_in(client, db_session, email, pw)
    _save_profile(
        db_session,
        email,
        handle="maria_t",
        display_name="Maria T",
        bio="Coffee & code",
        avatar_storage_key="avatars/avatar-maria.png",
        avatar_url="https://cdn.example.com/avatars/avatar-maria.png",
        follower_count=120,
        following_count=80,
    )

    response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert response.status_code == 200
    body = response.json()
    assert body["handle"] == "maria_t"
    assert body["displayName"] == "Maria T"
    assert body["bio"] == "Coffee & code"
    assert "avatar-maria.png" in (body.get("avatarStorageKey") or "") or "avatar-maria.png" in (
        body.get("avatarUrl") or ""
    )
    assert body["followerCount"] == 120
    assert body["followingCount"] == 80


def test_tc048_blocked_and_blocking_users_retain_independent_authenticated_access(
    client: TestClient, db_session: Session
) -> None:
    noah_email = _email("noah")
    noah_pw = secrets.token_urlsafe(16)
    zara_email = _email("zara")
    zara_pw = secrets.token_urlsafe(16)

    ensure_user(db_session, email=noah_email, password=noah_pw, role=USER_ROLE, verified=True)
    ensure_user(db_session, email=zara_email, password=zara_pw, role=USER_ROLE, verified=True)
    db_session.flush()

    # Noah has blocked Zara. No block endpoint is exposed by this story's API, so the
    # relationship is seeded directly, the way other preconditions with no API route are
    # built in this kit's tests (see test_us006_profile.py).
    noah = find_user(db_session, noah_email)
    zara = find_user(db_session, zara_email)
    assert noah is not None
    assert zara is not None
    noah.blocked_user_ids = [*(noah.blocked_user_ids or []), zara.id]
    db_session.flush()

    noah_login = client.post("/auth/login", json={"email": noah_email, "password": noah_pw})
    assert noah_login.status_code == 200, noah_login.text
    noah_tok = noah_login.json()["token"]

    noah_me = client.get("/me", headers={"Authorization": f"Bearer {noah_tok}"})
    assert noah_me.status_code == 200
    assert noah_me.json().get("email") == noah_email

    noah_logout = client.post("/auth/logout", headers={"Authorization": f"Bearer {noah_tok}"})
    assert noah_logout.status_code == 200

    zara_login = client.post("/auth/login", json={"email": zara_email, "password": zara_pw})
    assert zara_login.status_code == 200, zara_login.text
    zara_tok = zara_login.json()["token"]

    zara_me = client.get("/me", headers={"Authorization": f"Bearer {zara_tok}"})
    assert zara_me.status_code == 200
    assert zara_me.json().get("email") == zara_email

    zara_logout = client.post("/auth/logout", headers={"Authorization": f"Bearer {zara_tok}"})
    assert zara_logout.status_code == 200
