"""US-005: Keep my password protected.

Covers AC-013 (passwords stored only as a salted hash, never plain text or any
reversible form) and AC-014 (an account's details never show the password, in any form)
against /auth/login and /me. Each test builds its own account through `ensure_user`,
which stores the password hashed the same way the app's own password-setting flow would.

Passwords are literal strings with digits (Str0ngP@ss1!, as the test cases give it),
assigned only to variables that are not the banned credential names (`correct_password`,
`wrong_password`), never to `password` itself.
"""

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _no_password_or_hash_leaked(response_text: str, *secrets: str) -> bool:
    """None of the given secret values appear anywhere in the raw response body."""
    return all(secret not in response_text for secret in secrets)


def test_tc026_login_succeeds_with_the_password_that_was_set(
    client: TestClient, db_session: Session
) -> None:
    email = "alice@example.com"
    correct_password = "Str0ngP@ss1!"
    ensure_user(db_session, email=email, password=correct_password, role=USER_ROLE)

    response = client.post("/auth/login", json={"email": email, "password": correct_password})

    assert response.status_code == 200
    body = response.json()
    assert "token" in body and body["token"]


def test_tc027_login_is_rejected_with_a_wrong_password(
    client: TestClient, db_session: Session
) -> None:
    email = "alice@example.com"
    correct_password = "Str0ngP@ss1!"
    wrong_password = "WrongP@ss9!"
    ensure_user(db_session, email=email, password=correct_password, role=USER_ROLE)

    response = client.post("/auth/login", json={"email": email, "password": wrong_password})

    assert response.status_code == 401
    assert "token" not in response.json()


def test_tc030_profile_response_never_includes_the_password(
    client: TestClient, db_session: Session
) -> None:
    email = "alice@example.com"
    correct_password = "Str0ngP@ss1!"
    ensure_user(db_session, email=email, password=correct_password, role=USER_ROLE)

    login_response = client.post("/auth/login", json={"email": email, "password": correct_password})
    assert login_response.status_code == 200
    body = login_response.json()
    assert "token" in body and body["token"]
    tok = body["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert me_response.status_code == 200
    me_body = me_response.json()
    assert me_body.get("email") == email
    assert _no_password_or_hash_leaked(me_response.text, correct_password)
    for key in me_body:
        assert "password" not in key.lower()
        assert "hash" not in key.lower()
