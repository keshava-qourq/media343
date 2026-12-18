"""US-006: edit my public profile.

PATCH /me saves handle/display name/bio (AC-015, AC-016); POST /me/avatar uploads an
avatar to S3 and attaches its CDN url (AC-017, NFR-009). Both return the caller's own,
now-updated profile, the same shape GET /me returns (app/routers/auth.py), so a save is
immediately visible without a second round trip.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.errors import (
    PROFILE_AVATAR_INVALID_TYPE,
    PROFILE_AVATAR_TOO_LARGE,
    PROFILE_BIO_TOO_LONG,
    PROFILE_DISPLAY_NAME_TOO_LONG,
    PROFILE_HANDLE_INVALID,
    PROFILE_HANDLE_TAKEN,
)
from app.models import User
from app.routers.auth import _profile, current_user
from app.schemas import ProfileUpdateRequest, UserRead
from app.services import (
    BioTooLong,
    DisplayNameTooLong,
    HandleInvalid,
    HandleTaken,
    save_avatar,
    update_profile,
)
from app.storage import AvatarInvalidType, AvatarTooLarge, upload_avatar

router = APIRouter(tags=["Profile"])


@router.patch(
    "/me",
    response_model=UserRead,
    responses={
        **PROFILE_HANDLE_INVALID.response(),
        **PROFILE_HANDLE_TAKEN.response(),
        **PROFILE_DISPLAY_NAME_TOO_LONG.response(),
        **PROFILE_BIO_TOO_LONG.response(),
    },
)
def update_me(
    body: ProfileUpdateRequest,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> UserRead:
    try:
        update_profile(
            db,
            user,
            handle=body.handle,
            display_name=body.display_name,
            bio=body.bio,
        )
    except HandleInvalid as exc:
        raise HTTPException(PROFILE_HANDLE_INVALID.status_code, str(exc)) from exc
    except HandleTaken as exc:
        raise HTTPException(PROFILE_HANDLE_TAKEN.status_code, str(exc)) from exc
    except DisplayNameTooLong as exc:
        raise HTTPException(PROFILE_DISPLAY_NAME_TOO_LONG.status_code, str(exc)) from exc
    except BioTooLong as exc:
        raise HTTPException(PROFILE_BIO_TOO_LONG.status_code, str(exc)) from exc
    db.commit()
    return _profile(user)


@router.post(
    "/me/avatar",
    response_model=UserRead,
    responses={
        **PROFILE_AVATAR_TOO_LARGE.response(),
        **PROFILE_AVATAR_INVALID_TYPE.response(),
    },
)
async def upload_my_avatar(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
    file: Annotated[UploadFile, File(...)],
) -> UserRead:
    content = await file.read()
    try:
        storage_key, url = upload_avatar(
            str(user.id),
            file.filename or "avatar",
            content,
            file.content_type or "application/octet-stream",
        )
    except AvatarTooLarge as exc:
        raise HTTPException(PROFILE_AVATAR_TOO_LARGE.status_code, str(exc)) from exc
    except AvatarInvalidType as exc:
        raise HTTPException(PROFILE_AVATAR_INVALID_TYPE.status_code, str(exc)) from exc
    save_avatar(db, user, storage_key=storage_key, url=url)
    db.commit()
    return _profile(user)
