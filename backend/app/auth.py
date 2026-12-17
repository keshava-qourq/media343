"""Sign-in: an email and a password in, an opaque bearer session token out.

Part of the scaffold's test kit, so the seed script, the signed-in test client and the
smoke check have a real login from the first commit. The frontend and the API are on
different origins once deployed, so the token travels in the response body and comes back
as `Authorization: Bearer <token>`, never as a cookie.

US-004 turns this into a real session: the token is a random opaque string, never a JWT,
because a signed-in session must be revocable on sign-out (AC-011) and must expire after
a period of idle time (AC-012) -- neither is possible with a self-contained, stateless
token. Only a sha256 hash of the token is stored (app/models.py, `UserSession`), so a
leaked database cannot be replayed as a session.

SESSION_IDLE_MINUTES configures how long a session may sit idle before it stops working
(AC-012); see .env.example.
"""

import hashlib
import os
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated, Any
from uuid import uuid4

import bcrypt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api_model import ApiModel
from app.database import get_db
from app.errors import ACCOUNT_NOT_VERIFIED, INVALID_CREDENTIALS, NOT_AUTHENTICATED
from app.models import STATUS_ACTIVE, STATUS_BANNED, STATUS_SUSPENDED, User, UserSession

ADMIN_ROLE = "admin"
USER_ROLE = "user"

IDLE_TIMEOUT = timedelta(minutes=int(os.getenv("SESSION_IDLE_MINUTES", "15")))

_bearer = HTTPBearer(auto_error=False)
# The users table may come from the approved data model, so its key is read, not assumed:
# an integer key is made by the database, a text key here.
_KEY_COLUMN = User.__mapper__.primary_key[0]
_KEY = User.__mapper__.get_property_by_column(_KEY_COLUMN).key

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginRequest(ApiModel):
    email: str
    password: str


class LoginResponse(ApiModel):
    # "token", not "access_token": one word reads the same in camelCase, and it is a name
    # the platform's smoke check looks for.
    token: str


class CurrentUser(ApiModel):
    id: str
    email: str
    role: str
    # US-002 (AC-005): the age self-attestation recorded at registration.
    age_confirmed: bool
    # US-003 (AC-007): whether the account has opened its verification link yet.
    verified: bool
    # Derived from `status`: false once an administrator suspends or bans the account.
    active: bool


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:  # not a bcrypt hash
        return False


def find_user(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


def ensure_user(
    session: Session,
    *,
    email: str,
    password: str,
    role: str,
    status: str = STATUS_ACTIVE,
    verified: bool | None = None,
    suspended: bool = False,
    banned: bool = False,
    handle: str | None = None,
    display_name: str | None = None,
    bio: str | None = None,
    avatar_url: str | None = None,
    follower_count: int | None = None,
    following_count: int | None = None,
    blocked_emails: list[str] | None = None,
) -> bool:
    """Create the user unless one with this email exists. True when it was created.

    `verified=False` sets up an account that has not opened its verification link yet
    (US-003, AC-007). `suspended=True`/`banned=True` set the account's restricted status
    the same way an administrator would (US-004, AC-010/AC-011) -- there is no such
    endpoint in the API spec to call instead -- and take priority over `status`.

    `handle`, `display_name`, `bio`, `avatar_url`, `follower_count` and `following_count`
    set up the public profile fields of US-006/US-007 (AC-015, AC-018) directly, the same
    way, since there is no API endpoint that lets a test put an existing account at a
    specific follower/following count or a handle chosen up front. `handle` is stored
    exactly as given (unlike the PATCH /me path in app/services.py, which strips a
    leading "@" from what a caller submits), since this sets up the stored value
    directly rather than simulating a save through that endpoint.

    `blocked_emails` names accounts this one has blocked, for US-020 (not yet built: no
    block entity exists in the data model and no endpoint can create one). Accepted here
    only so a test can state that precondition; it has nothing to record it against yet,
    and GET /me (US-007, AC-019, NFR-006) never has anything of another account to hide
    from its owner in the first place, so there is nothing else for this to affect.

    Calling this a second time for an email that already exists never recreates the
    account or touches its password, but it does move it into any restriction,
    verification or profile state named here, leaving anything not named as it was. That
    is how a test moves an account that already holds a session into a restricted state
    after the fact (TC-018, TC-019), the way an administrator's action would.
    """
    del blocked_emails
    resolved_status = STATUS_BANNED if banned else STATUS_SUSPENDED if suspended else status
    normalized_handle = handle.strip() if handle is not None else None

    existing = find_user(session, email)
    if existing is not None:
        if suspended or banned:
            existing.status = resolved_status
        if verified is not None:
            existing.verified = verified
        if normalized_handle is not None:
            existing.handle = normalized_handle
        if display_name is not None:
            existing.display_name = display_name
        if bio is not None:
            existing.bio = bio
        if avatar_url is not None:
            existing.avatar_url = avatar_url
        if follower_count is not None:
            existing.follower_count = follower_count
        if following_count is not None:
            existing.following_count = following_count
        session.flush()
        return False

    values: dict[str, Any] = {
        "email": email,
        "password_hash": hash_password(password),
        "role": role,
        "status": resolved_status,
        "verified": True if verified is None else verified,
        # Every account this helper creates stands in for one made through
        # registration, which requires the age self-attestation checkbox (AC-005): an
        # attempt made without it never creates an account at all.
        "age_confirmed": True,
        "handle": normalized_handle,
        "display_name": display_name,
        "bio": bio,
        "avatar_url": avatar_url,
        "follower_count": follower_count or 0,
        "following_count": following_count or 0,
    }
    if _KEY_COLUMN.type.python_type is str:
        values[_KEY] = str(uuid4())
    session.add(User(**values))
    session.flush()
    return True


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _as_utc(moment: datetime) -> datetime:
    """`moment`, timezone-aware. Some databases (SQLite) drop the offset on the round trip."""
    return moment if moment.tzinfo is not None else moment.replace(tzinfo=UTC)


def create_session(db: Session, user: User) -> str:
    """Issue a new opaque token for `user` and persist the session it backs."""
    token = secrets.token_urlsafe(32)
    now = datetime.now(UTC)
    db.add(
        UserSession(
            id=str(uuid4()),
            user_id=str(getattr(user, _KEY)),
            token_hash=_hash_token(token),
            created_at=now,
            last_seen_at=now,
        )
    )
    db.commit()
    return token


def find_active_session(db: Session, token: str) -> UserSession | None:
    """The session `token` names, unless it was never issued, was revoked (AC-011), or
    has sat idle past SESSION_IDLE_MINUTES (AC-012)."""
    row = db.scalars(
        select(UserSession).where(UserSession.token_hash == _hash_token(token))
    ).first()
    if row is None or row.revoked_at is not None:
        return None
    if datetime.now(UTC) - _as_utc(row.last_seen_at) > IDLE_TIMEOUT:
        return None
    return row


def revoke_session(db: Session, row: UserSession) -> None:
    """End `row` (AC-011): sign-out, or an account being suspended or banned."""
    row.revoked_at = datetime.now(UTC)
    db.commit()


def _refused() -> HTTPException:
    status_code, message = NOT_AUTHENTICATED
    return HTTPException(status_code, message, headers={"WWW-Authenticate": "Bearer"})


def _bearer_token(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> str:
    if credentials is None:
        raise _refused()
    return credentials.credentials


def current_session(
    token: Annotated[str, Depends(_bearer_token)],
    session: Annotated[Session, Depends(get_db)],
) -> tuple[UserSession, User]:
    """The session `token` names and the user it belongs to, or 401 (AC-011, AC-012).

    Add `Depends(current_session)` to a route that must revoke the session it was called
    with (POST /auth/logout); add `Depends(current_user)` to one that only needs who is
    signed in.
    """
    row = find_active_session(session, token)
    if row is None:
        raise _refused()
    key_type = _KEY_COLUMN.type.python_type
    user = session.get(User, key_type(row.user_id))
    if user is None or user.status != STATUS_ACTIVE:
        # A suspended or banned account loses its already-active sessions immediately
        # (AC-011, NFR-002), not only future sign-ins: this check runs on every call.
        raise _refused()
    row.last_seen_at = datetime.now(UTC)
    session.commit()
    return row, user


def current_user(
    pair: Annotated[tuple[UserSession, User], Depends(current_session)],
) -> User:
    """The signed-in user. Add `Depends(current_user)` to any route that needs one."""
    return pair[1]


@router.post("/login", responses={401: {"description": INVALID_CREDENTIALS[1]}})
def login(body: LoginRequest, session: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    user = find_user(session, body.email.strip())
    if (
        user is None
        or not verify_password(body.password, user.password_hash or "")
        or user.status != STATUS_ACTIVE
    ):
        # AC-010/NFR-003: a wrong password, an unknown email and a suspended or banned
        # account are all refused with the same message, so none can be told apart.
        status_code, message = INVALID_CREDENTIALS
        raise HTTPException(status_code, message)
    if not user.verified:
        # AC-007: unlike the refusals above, this one is allowed -- and meant -- to say
        # why, so the user knows to go open the verification link.
        status_code, message = ACCOUNT_NOT_VERIFIED
        raise HTTPException(status_code, message)
    return LoginResponse(token=create_session(session, user))


@router.get("/me")
def me(user: Annotated[User, Depends(current_user)]) -> CurrentUser:
    return CurrentUser(
        id=str(getattr(user, _KEY)),
        email=user.email,
        role=user.role,
        age_confirmed=user.age_confirmed,
        verified=user.verified,
        active=user.status == STATUS_ACTIVE,
    )
