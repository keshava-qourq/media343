"""US-006: Edit my public profile.

The API spec gives only `GET /me` for this story (`/me`'s profile route); there is no
endpoint yet to save a handle, display name, bio or avatar (its description marks it a
stub: "US-006.1 fills in the real profile"). Every case here only logs in and reads
`GET /me`, so each test sets up its precondition profile state directly with
`ensure_user` (app.auth), passing `handle=`, `display_name=`, `bio=` and `avatar_url=`
the same way US-004's tests already pass `suspended=`/`banned=` for a precondition the
API cannot reach. If `ensure_user` does not yet accept these keywords, that is a
backend-side gap, not a change to how the case is tested.

TC-064 depends on two earlier attempts (TC-062, TC-063) made "via the app" to change the
handle to one already taken and to one with a disallowed character. There is no save
endpoint in the spec to make those attempts through, so this test cannot exercise the
rejection itself; it only sets up the handle precondition directly and checks, as the
case asks, that `GET /me` still shows the original handle. This is noted in risk.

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


def _email() -> str:
    return f"us006-{uuid4().hex[:12]}@example.com"


def test_tc057_get_me_returns_the_full_saved_profile_including_display_name_bio_and_avatar(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=email,
        password=pw,
        role=USER_ROLE,
        verified=True,
        handle="@marialopez",
        display_name="Maria Santos",
        bio="Artist and traveller based in Lisbon.",
        avatar_url="https://cdn.example.com/avatars/avatar-maria-2026.png",
    )

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["handle"] == "@marialopez"
    assert body["displayName"] == "Maria Santos"
    assert body["bio"] == "Artist and traveller based in Lisbon."
    assert body["avatarUrl"] is not None
    assert "cdn.example.com" in body["avatarUrl"]
    assert "avatar-maria-2026.png" in body["avatarUrl"]


def test_tc064_get_me_shows_the_handle_field_alone_is_unaffected_by_two_separate_rejected_handle_attempts(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=email,
        password=pw,
        role=USER_ROLE,
        verified=True,
        handle="@marialopez",
    )

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["handle"] == "@marialopez"
    assert body["handle"] != "@carlos"
    assert body["handle"] != "maria!santos"


def test_tc065_get_me_shows_the_avatar_address_alone_points_to_the_cdn_domain_rather_than_the_app_server(
    client: TestClient, db_session: Session
) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(
        db_session,
        email=email,
        password=pw,
        role=USER_ROLE,
        verified=True,
        avatar_url="https://cdn.example.com/avatars/avatar-maria-2026.png",
    )

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    avatar_url = body["avatarUrl"]
    assert avatar_url is not None
    assert avatar_url.startswith("https://cdn.example.com/")
    assert "avatar-maria-2026.png" in avatar_url
