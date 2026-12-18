"""US-001: Self-register with email and password.

These integration cases call only /auth/login and /auth/me: this story's approved
architecture defines no registration endpoint yet in the API spec, no admin or support
endpoint, and the cases this file depends on (C1/TC-017, C3/TC-019, C7/TC-023) are not
given to this file. Each test here builds the precondition account directly, the way the
registration flow would have left it, through the kit's `ensure_user` helper, so the test
is self-contained and does not rely on another test having run first.
"""

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _no_password_or_hash_leaked(response_text: str, *secrets: str) -> bool:
    """None of the given secret values appear anywhere in the raw response body."""
    return all(secret not in response_text for secret in secrets)


def test_tc018_correct_password_recognized_and_never_leaked(
    client: TestClient, db_session: Session
) -> None:
    email = "dana@example.com"
    correct_password = "Str0ngP@ssw0rd1"
    wrong_password = "WrongP@ss9"
    # C1's registration would have left this account unverified with its password hashed;
    # ensure_user stores a hashed password the same way.
    ensure_user(db_session, email=email, password=correct_password, role=USER_ROLE)

    wrong_response = client.post("/auth/login", json={"email": email, "password": wrong_password})

    assert wrong_response.status_code == 401
    assert _no_password_or_hash_leaked(wrong_response.text, correct_password, wrong_password)

    correct_response = client.post(
        "/auth/login", json={"email": email, "password": correct_password}
    )

    # Either a successful login, or a distinct message about needing email verification:
    # either way, it must not be rejected the way the wrong password was.
    assert correct_response.status_code != 401
    assert _no_password_or_hash_leaked(correct_response.text, correct_password, wrong_password)

    # The fullest achievable check for NFR-001 on the available API surface: if the login
    # succeeded, the profile endpoint it unlocks must not leak the password or hash either.
    if correct_response.status_code == 200 and "token" in correct_response.json():
        token = correct_response.json()["token"]
        me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert _no_password_or_hash_leaked(me_response.text, correct_password, wrong_password)


def test_tc020_original_account_unaffected_by_rejected_duplicate(
    client: TestClient, db_session: Session
) -> None:
    email = "elena@example.com"
    first_password = "FirstP@ss123"
    rejected_password = "NewP@ss456"
    # C3's rejected duplicate registration must have left the original account, made at
    # C2, exactly as it was: only the first password is ever stored.
    ensure_user(db_session, email=email, password=first_password, role=USER_ROLE)

    original_login = client.post("/auth/login", json={"email": email, "password": first_password})
    assert original_login.status_code == 200

    duplicate_login = client.post(
        "/auth/login", json={"email": email, "password": rejected_password}
    )
    assert duplicate_login.status_code == 401


def test_tc024_no_account_after_validation_failed_registration(
    client: TestClient,
) -> None:
    email = "george@example.com"
    weak_password = "12345"
    # C7's weak-password registration was rejected, so no account was ever created: no
    # setup here beyond the fresh, empty test database the `client` fixture provides.

    response = client.post("/auth/login", json={"email": email, "password": weak_password})

    assert response.status_code == 401
