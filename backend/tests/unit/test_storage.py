"""Unit tests for US-006.2's avatar storage (app/storage.py).

`boto3.client` is monkeypatched to a recording fake: these tests never reach a real AWS
account, but confirm the object is sent to S3 (bucket/key/body) and that the returned
URL is the separate CDN address (AC-017, NFR-009), not the bucket host or a filesystem
path.
"""

from typing import Any

import pytest

from app import storage


class _FakeS3Client:
    def __init__(self) -> None:
        self.put_calls: list[dict[str, Any]] = []

    def put_object(self, **kwargs: Any) -> None:
        self.put_calls.append(kwargs)


@pytest.fixture
def fake_s3(monkeypatch: pytest.MonkeyPatch) -> _FakeS3Client:
    client = _FakeS3Client()
    monkeypatch.setattr(storage.boto3, "client", lambda *a, **kw: client)
    monkeypatch.setenv("AVATAR_S3_BUCKET", "media343-avatars-test")
    monkeypatch.setenv("AVATAR_CDN_BASE_URL", "https://cdn.example.net")
    return client


def test_ac017_avatar_is_stored_in_s3(fake_s3: _FakeS3Client) -> None:
    storage.upload_avatar("user-1", "avatar-mia.png", b"\x89PNG...", "image/png")

    assert len(fake_s3.put_calls) == 1
    call = fake_s3.put_calls[0]
    assert call["Bucket"] == "media343-avatars-test"
    assert call["Key"].startswith("avatars/user-1/")
    assert call["Key"].endswith(".png")
    assert call["Body"] == b"\x89PNG..."


def test_ac017_nfr009_returned_url_is_a_separate_cdn_address(fake_s3: _FakeS3Client) -> None:
    key, url = storage.upload_avatar("user-1", "avatar-noah.jpg", b"data", "image/jpeg")

    assert url == f"https://cdn.example.net/{key}"
    assert "media343-avatars-test" not in url
    assert not url.startswith("s3:")


def test_rejects_an_oversized_avatar(fake_s3: _FakeS3Client) -> None:
    oversized = b"x" * (storage.AVATAR_MAX_BYTES + 1)

    with pytest.raises(storage.AvatarTooLarge):
        storage.upload_avatar("user-1", "big.png", oversized, "image/png")
    assert fake_s3.put_calls == []


def test_rejects_a_disallowed_content_type(fake_s3: _FakeS3Client) -> None:
    with pytest.raises(storage.AvatarInvalidType):
        storage.upload_avatar("user-1", "doc.pdf", b"data", "application/pdf")
    assert fake_s3.put_calls == []
