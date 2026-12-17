"""Unit tests for US-006.2: avatar upload to S3.

Each test calls `app.services.save_avatar` directly, with no HTTP layer, against the
shared `db_session` fixture (tests/conftest.py). `app.storage.upload_avatar` is
monkeypatched so no test ever reaches real S3.
"""

import secrets

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app import storage
from app.auth import USER_ROLE, User, ensure_user, find_user
from app.errors import AVATAR_INVALID_TYPE, AVATAR_TOO_LARGE
from app.services import save_avatar


def _email() -> str:
    return f"unit-{secrets.token_urlsafe(8).lower()}@example.com"


def _user(db_session: Session) -> User:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    user = find_user(db_session, email)
    assert user is not None
    return user


def test_ac017_a_saved_avatar_is_served_from_the_cdn_domain(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("AVATAR_CDN_DOMAIN", "cdn.example.com")
    uploaded: dict[str, object] = {}
    monkeypatch.setattr(
        storage,
        "upload_avatar",
        lambda key, content, content_type: uploaded.update(
            key=key, content=content, content_type=content_type
        ),
    )
    user = _user(db_session)

    updated = save_avatar(db_session, user, content=b"fake-image-bytes", content_type="image/png")

    assert updated.avatar_url is not None
    assert updated.avatar_url.startswith("https://cdn.example.com/")
    assert uploaded["content"] == b"fake-image-bytes"
    assert uploaded["content_type"] == "image/png"


def test_ac017_the_avatar_address_is_never_the_app_server_or_a_raw_bucket_address(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(storage, "upload_avatar", lambda *args, **kwargs: None)
    user = _user(db_session)

    updated = save_avatar(db_session, user, content=b"fake-image-bytes", content_type="image/png")

    assert updated.avatar_url is not None
    assert "amazonaws.com" not in updated.avatar_url
    assert "/api/" not in updated.avatar_url


def test_ac017_an_avatar_key_is_scoped_to_its_user_and_unique(db_session: Session) -> None:
    user = _user(db_session)

    first = storage.build_avatar_key(str(user.id), "image/png")
    second = storage.build_avatar_key(str(user.id), "image/png")

    assert first != second
    assert first.startswith(f"avatars/{user.id}/")
    assert first.endswith(".png")


def test_ac017_a_disallowed_file_type_is_rejected(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(storage, "upload_avatar", lambda *a, **k: pytest.fail("must not upload"))
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        save_avatar(db_session, user, content=b"not-an-image", content_type="text/plain")

    assert excinfo.value.status_code == AVATAR_INVALID_TYPE[0]
    assert user.avatar_url is None


def test_ac017_an_oversized_avatar_is_rejected(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(storage, "upload_avatar", lambda *a, **k: pytest.fail("must not upload"))
    user = _user(db_session)
    oversized = b"x" * (storage.MAX_AVATAR_BYTES + 1)

    with pytest.raises(HTTPException) as excinfo:
        save_avatar(db_session, user, content=oversized, content_type="image/png")

    assert excinfo.value.status_code == AVATAR_TOO_LARGE[0]
    assert user.avatar_url is None
