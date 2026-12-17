"""US-006: the authenticated user's public profile.

Its own router, at the API root (not under /auth), because it is a distinct resource
from the auth identity check already at GET /auth/me (app/auth.py): that one confirms
who is signed in, this one returns and edits the profile fields anyone viewing the
profile sees (AC-015, AC-016, AC-017).
"""

from typing import Annotated

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.auth import User, current_user
from app.database import get_db
from app.errors import (
    AVATAR_INVALID_TYPE,
    AVATAR_TOO_LARGE,
    HANDLE_INVALID,
    HANDLE_TAKEN,
    NOT_AUTHENTICATED,
    PROFILE_FIELD_TOO_LONG,
)
from app.schemas import ProfileResponse, ProfileUpdateRequest
from app.services import save_avatar, update_profile, view_profile

router = APIRouter(tags=["Profile"])


def _to_response(user: User) -> ProfileResponse:
    return view_profile(user)


@router.get("/me", responses={401: {"description": NOT_AUTHENTICATED[1]}})
def get_profile(user: Annotated[User, Depends(current_user)]) -> ProfileResponse:
    """AC-015: the profile exactly as it was last saved.

    US-007 (AC-018, AC-019): handle, display name, bio, avatar and follower/following
    counts, the fields a public profile view is built from. This always shows the
    signed-in user's own account, so a block between them and anyone else (NFR-006)
    never has anything of theirs to hide here (see app/services.py `view_profile`).
    """
    return _to_response(user)


@router.patch(
    "/me",
    responses={
        401: {"description": NOT_AUTHENTICATED[1]},
        409: {"description": HANDLE_TAKEN[1]},
        422: {"description": f"{HANDLE_INVALID[1]} {PROFILE_FIELD_TOO_LONG[1]}"},
    },
)
def update_my_profile(
    body: ProfileUpdateRequest,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> ProfileResponse:
    """AC-015: save a display name, bio and/or handle within their limits.

    AC-016: a taken or invalid handle is rejected (409 / 422) and nothing is changed.
    """
    update_profile(db, user, body)
    return _to_response(user)


@router.post(
    "/me/avatar",
    responses={
        401: {"description": NOT_AUTHENTICATED[1]},
        413: {"description": AVATAR_TOO_LARGE[1]},
        422: {"description": AVATAR_INVALID_TYPE[1]},
    },
)
async def upload_my_avatar(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
    file: Annotated[UploadFile, File()],
) -> ProfileResponse:
    """AC-017: store the uploaded image in S3 and save its CDN address as the avatar."""
    content = await file.read()
    save_avatar(db, user, content=content, content_type=file.content_type or "")
    return _to_response(user)
