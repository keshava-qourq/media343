"""US-006.2: avatar uploads land in Amazon S3, and are served from a CDN domain.

AC-017 requires the image to actually be stored in S3; NFR-009 requires it to be
served quickly to a broadly global audience through a CDN rather than from the app
server or database. Those are two different addresses for the same object: the
storage key (`avatars/<user>/<uuid>.<ext>`) is where the bytes live in the bucket
named by AVATAR_S3_BUCKET, while the URL handed back to callers always points at the
CDN domain named by AVATAR_CDN_BASE_URL, which fronts that bucket. The app server
never serves the bytes itself.
"""

import os
from uuid import uuid4

import boto3

AVATAR_MAX_BYTES = 5 * 1024 * 1024  # 5 MB (AC-017's own size limit)
ALLOWED_CONTENT_TYPES = frozenset({"image/png", "image/jpeg", "image/gif", "image/webp"})


class AvatarTooLarge(ValueError):
    """Raised when the uploaded avatar exceeds AVATAR_MAX_BYTES."""


class AvatarInvalidType(ValueError):
    """Raised when the uploaded avatar's content type is not an allowed image type."""


def _bucket() -> str:
    return os.getenv("AVATAR_S3_BUCKET", "media343-avatars")


def _cdn_base() -> str:
    return os.getenv("AVATAR_CDN_BASE_URL", "https://cdn.media343.example.com").rstrip("/")


def storage_key(user_id: str, filename: str) -> str:
    """The S3 object key the avatar is stored under: unique per upload, so an old
    avatar is never overwritten by a failed or concurrent one."""
    suffix = filename.rsplit(".", 1)[-1].lower() if "." in filename else "bin"
    return f"avatars/{user_id}/{uuid4().hex}.{suffix}"


def cdn_url(key: str) -> str:
    """The public, browser-openable address the avatar is displayed from (NFR-009):
    the CDN domain, never the bucket's own host and never a filesystem path."""
    return f"{_cdn_base()}/{key}"


def validate_avatar(content: bytes, content_type: str) -> None:
    """Raises AvatarTooLarge / AvatarInvalidType when the upload fails AC-017's limits."""
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise AvatarInvalidType("Avatar must be a PNG, JPEG, GIF or WEBP image.")
    if len(content) > AVATAR_MAX_BYTES:
        raise AvatarTooLarge("Avatar must be 5MB or smaller.")


def upload_avatar(
    user_id: str, filename: str, content: bytes, content_type: str
) -> tuple[str, str]:
    """Validate and store the avatar bytes in S3; returns (storage_key, cdn_url).

    The caller (app.services) turns AvatarTooLarge/AvatarInvalidType into the story's
    error codes; this module only knows about S3 and the CDN.
    """
    validate_avatar(content, content_type)
    key = storage_key(user_id, filename)
    client = boto3.client("s3", endpoint_url=os.getenv("AWS_S3_ENDPOINT_URL") or None)
    client.put_object(Bucket=_bucket(), Key=key, Body=content, ContentType=content_type)
    return key, cdn_url(key)
