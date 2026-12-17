"""Avatar storage: Amazon S3, served afterwards through a CDN (AC-017, NFR-009).

The app itself never serves the avatar bytes: it uploads them to the configured S3
bucket (AVATAR_S3_BUCKET) and stores the CDN address the saved file is served at
(AVATAR_CDN_DOMAIN) on the user's profile, so the image reaches a broadly global
audience quickly through a CDN rather than from the app server or the database
(NFR-009). AWS credentials and region are read from the standard AWS environment
variables (or an attached role); see .env.example.
"""

import os
import uuid

import boto3

# PNG, JPEG and WebP cover what a browser's file picker and camera roll produce; anything
# else is rejected before it ever reaches S3 (AC-017, app/errors.py AVATAR_INVALID_TYPE).
ALLOWED_AVATAR_TYPES: dict[str, str] = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
}

MAX_AVATAR_BYTES = 5 * 1024 * 1024  # 5 MB (app/errors.py AVATAR_TOO_LARGE)


def build_avatar_key(user_id: str, content_type: str) -> str:
    """A fresh, unguessable S3 object key for a new avatar upload by `user_id`.

    A fresh key per upload (rather than overwriting one fixed key per user) means an
    old avatar at a CDN edge that has not expired yet is never confused with the new
    one: the profile's `avatar_url` always names the exact object that was uploaded.
    """
    extension = ALLOWED_AVATAR_TYPES[content_type]
    return f"avatars/{user_id}/{uuid.uuid4().hex}.{extension}"


def avatar_cdn_url(key: str) -> str:
    """The CDN address `key` is served at (AC-017, NFR-009), never the bucket's own."""
    domain = os.getenv("AVATAR_CDN_DOMAIN", "cdn.example.com")
    return f"https://{domain}/{key}"


def upload_avatar(key: str, content: bytes, content_type: str) -> None:
    """Store `content` at `key` in the configured S3 bucket (AC-017)."""
    bucket = os.environ["AVATAR_S3_BUCKET"]
    region = os.getenv("AWS_REGION", "us-east-1")
    client = boto3.client("s3", region_name=region)
    client.put_object(Bucket=bucket, Key=key, Body=content, ContentType=content_type)
