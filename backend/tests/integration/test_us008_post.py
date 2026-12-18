"""US-008: Create a short text post with an optional image.

No endpoint under this story exists yet (publishing, image upload); the story's
endpoints list is empty. The reviewed cases for this sprint instead exercise the
session API (/auth/login, /me, /auth/logout) that authorship, image-attachment
attribution and publish-attempt rejection will all depend on. Passwords are
generated at run time with `secrets.token_urlsafe`, never written as literals.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _email(local: str) -> str:
    return f"{local}@example.com"


def test_tc068_authenticated_identity_is_confirmed_before_publishing(
    client: TestClient, db_session: Session
) -> None:
    email = _email("mia")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})

    assert login_response.status_code == 200
    body = login_response.json()
    assert "token" in body and body["token"]
    tok = body["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert me_response.status_code == 200
    assert me_response.json()["email"] == email


def test_tc070_image_upload_requires_a_valid_authenticated_session(
    client: TestClient, db_session: Session
) -> None:
    email = _email("mia")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})

    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert me_response.status_code == 200
    assert me_response.json()["email"] == email

    invalid_token_response = client.get("/me", headers={"Authorization": "Bearer not-a-real-token"})

    assert invalid_token_response.status_code == 401


def test_tc076_revoked_session_cannot_be_used_to_attempt_publishing(
    client: TestClient, db_session: Session
) -> None:
    email = _email("mia")
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE, verified=True)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})

    assert login_response.status_code == 200
    tok = login_response.json()["token"]

    logout_response = client.post("/auth/logout", headers={"Authorization": f"Bearer {tok}"})

    assert logout_response.status_code == 200

    me_response = client.get("/me", headers={"Authorization": f"Bearer {tok}"})

    assert me_response.status_code == 401
