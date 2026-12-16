"""Unit tests for US-006.1: profile view and edit logic.

Each test calls `app.services.update_profile` directly, with no HTTP layer, against the
shared `db_session` fixture (tests/conftest.py), which runs on a real PostgreSQL
transaction rolled back at the test's end.
"""

import secrets

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, User, ensure_user, find_user
from app.errors import HANDLE_INVALID, HANDLE_TAKEN, PROFILE_FIELD_TOO_LONG
from app.schemas import ProfileUpdateRequest
from app.services import BIO_MAX_LENGTH, DISPLAY_NAME_MAX_LENGTH, update_profile


def _email() -> str:
    return f"unit-{secrets.token_urlsafe(8).lower()}@example.com"


def _user(db_session: Session) -> User:
    email = _email()
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    user = find_user(db_session, email)
    assert user is not None
    return user


def test_ac015_saving_within_limits_updates_the_profile(db_session: Session) -> None:
    user = _user(db_session)

    updated = update_profile(
        db_session,
        user,
        ProfileUpdateRequest(
            handle="marialopez", display_name="Maria Santos", bio="Artist and traveller."
        ),
    )

    assert updated.handle == "marialopez"
    assert updated.display_name == "Maria Santos"
    assert updated.bio == "Artist and traveller."


def test_ac015_a_field_left_out_keeps_its_current_value(db_session: Session) -> None:
    user = _user(db_session)
    update_profile(
        db_session, user, ProfileUpdateRequest(handle="marialopez", display_name="Maria")
    )

    updated = update_profile(db_session, user, ProfileUpdateRequest(bio="Now with a bio."))

    assert updated.handle == "marialopez"
    assert updated.display_name == "Maria"
    assert updated.bio == "Now with a bio."


def test_ac015_display_name_over_the_limit_is_rejected(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        update_profile(
            db_session,
            user,
            ProfileUpdateRequest(display_name="x" * (DISPLAY_NAME_MAX_LENGTH + 1)),
        )

    assert excinfo.value.status_code == PROFILE_FIELD_TOO_LONG[0]
    assert user.display_name is None


def test_ac015_bio_over_the_limit_is_rejected(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        update_profile(db_session, user, ProfileUpdateRequest(bio="x" * (BIO_MAX_LENGTH + 1)))

    assert excinfo.value.status_code == PROFILE_FIELD_TOO_LONG[0]
    assert user.bio is None


def test_ac016_a_taken_handle_is_rejected(db_session: Session) -> None:
    taken = _user(db_session)
    update_profile(db_session, taken, ProfileUpdateRequest(handle="carlos"))
    challenger = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        update_profile(db_session, challenger, ProfileUpdateRequest(handle="carlos"))

    assert excinfo.value.status_code == HANDLE_TAKEN[0]


def test_ac016_a_handle_taken_case_insensitively_is_rejected(db_session: Session) -> None:
    taken = _user(db_session)
    update_profile(db_session, taken, ProfileUpdateRequest(handle="carlos"))
    challenger = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        update_profile(db_session, challenger, ProfileUpdateRequest(handle="Carlos"))

    assert excinfo.value.status_code == HANDLE_TAKEN[0]


def test_ac016_a_disallowed_character_is_rejected(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        update_profile(db_session, user, ProfileUpdateRequest(handle="maria!santos"))

    assert excinfo.value.status_code == HANDLE_INVALID[0]
    assert user.handle is None


def test_ac016_a_handle_that_is_too_short_is_rejected(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        update_profile(db_session, user, ProfileUpdateRequest(handle="ab"))

    assert excinfo.value.status_code == HANDLE_INVALID[0]


def test_ac016_rejected_handle_attempts_leave_the_stored_handle_unchanged(
    db_session: Session,
) -> None:
    taken = _user(db_session)
    update_profile(db_session, taken, ProfileUpdateRequest(handle="carlos"))
    maria = _user(db_session)
    update_profile(db_session, maria, ProfileUpdateRequest(handle="marialopez"))

    with pytest.raises(HTTPException):
        update_profile(db_session, maria, ProfileUpdateRequest(handle="carlos"))
    with pytest.raises(HTTPException):
        update_profile(db_session, maria, ProfileUpdateRequest(handle="maria!santos"))

    reloaded = find_user(db_session, maria.email)
    assert reloaded is not None
    assert reloaded.handle == "marialopez"


def test_ac016_saving_your_own_current_handle_again_is_accepted(db_session: Session) -> None:
    user = _user(db_session)
    update_profile(db_session, user, ProfileUpdateRequest(handle="marialopez"))

    updated = update_profile(db_session, user, ProfileUpdateRequest(handle="marialopez"))

    assert updated.handle == "marialopez"


def test_ac016_a_leading_at_sign_is_stripped_before_saving(db_session: Session) -> None:
    user = _user(db_session)

    updated = update_profile(db_session, user, ProfileUpdateRequest(handle="@marialopez"))

    assert updated.handle == "marialopez"
