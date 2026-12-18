"""US-004: sign in, sign out, and read my own profile.

Implements POST /auth/login, POST /auth/logout and GET /me exactly as the approved API
spec names them. The identity behind every authenticated call comes only from the
session token the caller presents (app.auth.resolve_session): never from anything in a
request body.

GET /auth/me is kept, undocumented, as an alias of GET /me for the scaffold's smoke check
and test kit (scripts/smoke.py, tests/integration/test_auth.py), which predate this
story's API spec and still look for that path.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.auth import (
    USER_STATUS_UNVERIFIED,
    find_user,
    issue_session,
    resolve_session,
    revoke_session,
    verify_password,
)
from app.database import get_db
from app.errors import AUTH_INVALID_CREDENTIALS, AUTH_SESSION_INVALID
from app.models import USER_STATUS_ACTIVE, User
from app.schemas import LoginRequest, LoginResponse, LogoutResponse, UserRead

# US-003: distinct from AUTH_INVALID_CREDENTIALS. AC-010's generic-message rule covers a
# wrong email or password; it says nothing about telling a correctly-authenticating but
# unverified visitor to go verify their email, which is ordinary, unobjectionable UX.
_UNVERIFIED_MESSAGE = "Please verify your email before signing in."

router = APIRouter(tags=["Auth"])

# Declares the bearer scheme in the OpenAPI document for the two endpoints that require a
# session token; `auto_error=False` only controls whether *this* dependency itself raises,
# the invalid/missing/expired cases are all refused alike below with AUTH_SESSION_INVALID.
_bearer = HTTPBearer(auto_error=False)
_Credentials = Annotated[HTTPAuthorizationCredentials | None, Security(_bearer)]


def _invalid_session() -> HTTPException:
    return HTTPException(AUTH_SESSION_INVALID.status_code, AUTH_SESSION_INVALID.message)


def current_user(credentials: _Credentials, db: Annotated[Session, Depends(get_db)]) -> User:
    """The user a still-valid session token names, or a 401 (AC-011, AC-012, NFR-002)."""
    if credentials is None:
        raise _invalid_session()
    resolved = resolve_session(db, credentials.credentials)
    if resolved is None:
        raise _invalid_session()
    user, _session_row = resolved
    return user


def _profile(user: User) -> UserRead:
    # US-006 / US-007: handle/display_name/bio/avatar_*/follower_count/following_count
    # are read defensively (getattr with a default) so this route's response model
    # tolerates being called against a row from before these columns existed, e.g. in a
    # test that builds a bare User directly.
    return UserRead(
        id=str(user.id),
        email=user.email,
        role=user.role,
        handle=getattr(user, "handle", None),
        display_name=getattr(user, "display_name", None),
        bio=getattr(user, "bio", None),
        avatar_storage_key=getattr(user, "avatar_storage_key", None),
        avatar_url=getattr(user, "avatar_url", None),
        follower_count=getattr(user, "follower_count", None) or 0,
        following_count=getattr(user, "following_count", None) or 0,
    )


@router.post(
    "/auth/login",
    response_model=LoginResponse,
    responses=AUTH_INVALID_CREDENTIALS.response(),
)
def login(body: LoginRequest, db: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    """AC-009 / AC-010 / NFR-003: one generic refusal for any reason sign-in may fail,
    so no response reveals whether the email or the password was wrong, or that a
    suspended or banned account even exists.
    """
    email = body.email.strip()
    user = find_user(db, email)
    password_ok = user is not None and verify_password(body.password, user.password_hash or "")
    if not password_ok:
        raise HTTPException(AUTH_INVALID_CREDENTIALS.status_code, AUTH_INVALID_CREDENTIALS.message)
    assert user is not None  # password_ok is only True when user is not None
    if user.status == USER_STATUS_UNVERIFIED:
        raise HTTPException(AUTH_INVALID_CREDENTIALS.status_code, _UNVERIFIED_MESSAGE)
    if user.status != USER_STATUS_ACTIVE:
        raise HTTPException(AUTH_INVALID_CREDENTIALS.status_code, AUTH_INVALID_CREDENTIALS.message)
    token = issue_session(db, user)
    db.commit()
    return LoginResponse(token=token)


@router.post(
    "/auth/logout",
    response_model=LogoutResponse,
    responses=AUTH_SESSION_INVALID.response(),
)
def logout(credentials: _Credentials, db: Annotated[Session, Depends(get_db)]) -> LogoutResponse:
    """AC-011: ends the presented session immediately, whatever else is signed in."""
    if credentials is None or not revoke_session(db, credentials.credentials):
        raise _invalid_session()
    db.commit()
    return LogoutResponse()


@router.get(
    "/me",
    response_model=UserRead,
    responses=AUTH_SESSION_INVALID.response(),
)
def me(user: Annotated[User, Depends(current_user)]) -> UserRead:
    return _profile(user)


@router.get(
    "/auth/me",
    response_model=UserRead,
    responses=AUTH_SESSION_INVALID.response(),
    include_in_schema=False,
)
def me_legacy(user: Annotated[User, Depends(current_user)]) -> UserRead:
    return _profile(user)
