"""Unit tests for US-006's profile-save logic (app/services.py), against an in-memory
database. No FastAPI app and no Postgres: these exercise the service function the
PATCH /me route calls directly, one test per acceptance criterion / server-side rule.
"""

import secrets
from collections.abc import Iterator

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import ensure_user, find_user
from app.database import Base
from app.services import (
    BioTooLong,
    DisplayNameTooLong,
    HandleInvalid,
    HandleTaken,
    update_profile,
)


@pytest.fixture
def db() -> Iterator[Session]:
    engine = create_engine("sqlite://", future=True)
    Base.metadata.create_all(engine)
    with Session(engine, autoflush=False, expire_on_commit=False) as session:
        yield session
    engine.dispose()


def _new_user(db: Session):
    email = f"user-{secrets.token_hex(4)}@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db, email=email, password=pw, role="user")
    user = find_user(db, email)
    assert user is not None
    return user


def test_ac015_saves_display_name_and_bio_within_the_allowed_limits(db: Session) -> None:
    user = _new_user(db)

    update_profile(db, user, handle=None, display_name="Mia Chen", bio="Photographer.")

    assert user.display_name == "Mia Chen"
    assert user.bio == "Photographer."


def test_ac015_rejects_a_display_name_over_the_limit(db: Session) -> None:
    user = _new_user(db)

    with pytest.raises(DisplayNameTooLong, match="50"):
        update_profile(db, user, handle=None, display_name="x" * 51, bio=None)
    assert user.display_name is None


def test_ac015_rejects_a_bio_over_the_limit(db: Session) -> None:
    user = _new_user(db)

    with pytest.raises(BioTooLong, match="280"):
        update_profile(db, user, handle=None, display_name=None, bio="x" * 281)
    assert user.bio is None


def test_ac016_rejects_a_handle_with_disallowed_characters(db: Session) -> None:
    user = _new_user(db)

    with pytest.raises(HandleInvalid):
        update_profile(db, user, handle="Not Allowed!", display_name=None, bio=None)
    assert user.handle is None


def test_ac016_rejects_a_handle_that_is_already_taken(db: Session) -> None:
    owner = _new_user(db)
    update_profile(db, owner, handle="bob_music", display_name=None, bio=None)
    other = _new_user(db)
    update_profile(db, other, handle="dave123", display_name=None, bio=None)

    with pytest.raises(HandleTaken):
        update_profile(db, other, handle="bob_music", display_name=None, bio=None)

    # the rejected change leaves the previous handle untouched (TC-056)
    assert other.handle == "dave123"


def test_ac016_handle_uniqueness_is_case_insensitive(db: Session) -> None:
    owner = _new_user(db)
    update_profile(db, owner, handle="bob_music", display_name=None, bio=None)
    other = _new_user(db)

    with pytest.raises(HandleTaken):
        update_profile(db, other, handle="BOB_MUSIC", display_name=None, bio=None)
