"""Unit tests for US-007's public-profile data (app/models.py, app/services.py),
against an in-memory database: follower/following counts on the user row (AC-018) and
the blocking rule that hides two users from each other regardless of who blocked whom
(AC-019, NFR-006).
"""

import secrets
from collections.abc import Iterator
from datetime import UTC, datetime
from uuid import uuid4

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.auth import ensure_user, find_user
from app.database import Base
from app.models import Block
from app.services import is_blocked_between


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


def _block(db: Session, blocker_id: str, blocked_id: str) -> None:
    db.add(
        Block(
            id=str(uuid4()),
            blocker_id=blocker_id,
            blocked_id=blocked_id,
            created_at=datetime.now(UTC),
        )
    )
    db.flush()


def test_ac018_new_user_starts_with_zero_follower_and_following_counts(db: Session) -> None:
    user = _new_user(db)

    assert user.follower_count == 0
    assert user.following_count == 0


def test_ac018_saved_follower_and_following_counts_are_kept_on_the_row(db: Session) -> None:
    user = _new_user(db)

    user.follower_count = 120
    user.following_count = 80
    db.flush()
    db.refresh(user)

    assert user.follower_count == 120
    assert user.following_count == 80


def test_ac019_is_blocked_true_when_the_first_user_blocked_the_second(db: Session) -> None:
    noah = _new_user(db)
    zara = _new_user(db)
    _block(db, blocker_id=str(noah.id), blocked_id=str(zara.id))

    assert is_blocked_between(db, str(noah.id), str(zara.id)) is True


def test_nfr006_is_blocked_regardless_of_which_side_is_checked_first(db: Session) -> None:
    noah = _new_user(db)
    zara = _new_user(db)
    _block(db, blocker_id=str(noah.id), blocked_id=str(zara.id))

    # NFR-006: the block hides each from the other, not just the blocker's own view.
    assert is_blocked_between(db, str(zara.id), str(noah.id)) is True


def test_ac019_is_blocked_false_when_no_block_exists(db: Session) -> None:
    alice = _new_user(db)
    bob = _new_user(db)

    assert is_blocked_between(db, str(alice.id), str(bob.id)) is False


def test_ac019_a_block_between_two_users_does_not_affect_a_third(db: Session) -> None:
    noah = _new_user(db)
    zara = _new_user(db)
    mia = _new_user(db)
    _block(db, blocker_id=str(noah.id), blocked_id=str(zara.id))

    assert is_blocked_between(db, str(noah.id), str(mia.id)) is False
    assert is_blocked_between(db, str(zara.id), str(mia.id)) is False
