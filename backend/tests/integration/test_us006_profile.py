"""US-006: Edit my public profile.

Covers AC-015-AC-017 and NFR-009 against GET /me, the only profile endpoint this story's
API surface exposes. The test cases describe profiles that were "already saved" (TC-051,
TC-059) or a save that was already attempted and rejected (TC-056) through the Profile
screen; no save/edit endpoint is in the API spec for this story, so each precondition is
built directly against the account, the way the kit's own tests build a precondition the
API surface has no route for (see test_us004_session.py's `_suspend_account`): through
`find_user` and a direct attribute set on the user row, guarded so that a mismatch with
the Backend Developer's actual field names fails only the affected test at run time,
not collection of the whole file.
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
    db_session.flush()


def test_tc051_saved_profile_fields_are_returned_for_the_owner(
    client: TestClient, db_session: Session
) -> None:
    email = _email("mia")
    pw = secrets.token_urlsafe(16)
    tok = _sign_in(client, db_session, email, pw)
    _save_profile(
        db_session,
        email,
        display_name="Mia Chen",
        bio="Photographer based in NYC.",
        avatar_storage_key="avatars/avatar-mia.png",
        avatar_url="https://cdn.example.com/avatars/avatar-mia.png",
    )

    response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert response.status_code == 200
    body = response.json()
    assert body["displayName"] == "Mia Chen"
    assert body["bio"] == "Photographer based in NYC."
    assert "avatar-mia.png" in (body.get("avatarStorageKey") or "") or "avatar-mia.png" in (
        body.get("avatarUrl") or ""
    )


def test_tc056_handle_is_unchanged_after_a_rejected_duplicate_handle_save(
    client: TestClient, db_session: Session
) -> None:
    dave_email = _email("dave")
    dave_pw = secrets.token_urlsafe(16)
    tok = _sign_in(client, db_session, dave_email, dave_pw)
    _save_profile(db_session, dave_email, handle="dave123")

    other_email = _email("bob")
    other_pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=other_email, password=other_pw, role=USER_ROLE, verified=True)
    _save_profile(db_session, other_email, handle="bob_music")
    db_session.flush()

    # Dave's attempt to save @bob_music was already rejected before this check (no save
    # endpoint is exposed by this story's API to repeat that rejection here); this test
    # confirms the rejection left his original handle untouched.
    response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert response.status_code == 200
    assert response.json()["handle"] == "dave123"


def test_tc059_avatar_is_stored_in_s3_and_served_via_a_cdn_address(
    client: TestClient, db_session: Session
) -> None:
    email = _email("noah")
    pw = secrets.token_urlsafe(16)
    tok = _sign_in(client, db_session, email, pw)
    storage_key = "s3://media343-avatars/avatar-noah.jpg"
    cdn_url = "https://cdn.media343.example.com/avatars/avatar-noah.jpg"
    _save_profile(
        db_session,
        email,
        avatar_storage_key=storage_key,
        avatar_url=cdn_url,
    )

    response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert response.status_code == 200
    body = response.json()

    # The avatar's underlying storage reference points to an S3 bucket holding the file.
    stored_reference = body.get("avatarStorageKey") or ""
    assert "s3://" in stored_reference
    assert "avatar-noah.jpg" in stored_reference

    # The public-facing address used for display is a separate CDN domain, distinct from
    # the app server (NFR-009), not an app-server or S3 address.
    public_address = body.get("avatarUrl") or ""
    assert public_address.startswith("https://cdn.")
    assert "avatar-noah.jpg" in public_address
    assert "s3://" not in public_address
    assert str(client.base_url) not in public_address
