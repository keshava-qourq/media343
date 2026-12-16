"""The Auth endpoints added by US-004 that the pre-existing app/auth.py does not yet have.

POST /auth/login and GET /me already live in app/auth.py (part of the scaffold's test
kit: the seed script, the signed-in test client and the smoke check all sign in through
it). This router adds POST /auth/logout to the same path prefix, as its own router, so
this story's new endpoint can be reviewed and implemented without touching that file.
"""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import User, UserSession, current_session, revoke_session
from app.database import get_db
from app.errors import NOT_AUTHENTICATED
from app.schemas import LogoutResponse

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/logout",
    responses={401: {"description": NOT_AUTHENTICATED[1]}},
)
def logout(
    pair: Annotated[tuple[UserSession, User], Depends(current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> LogoutResponse:
    """Revoke the session token this call was authenticated with (AC-011)."""
    session_row, _ = pair
    revoke_session(db, session_row)
    return LogoutResponse()
