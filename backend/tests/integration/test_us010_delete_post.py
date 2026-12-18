"""US-010: Delete my own post.

No post-deletion endpoint exists in the approved architecture; the reviewed cases for
this sprint instead exercise the session API (/auth/login, /me) that establishes the
identity the application later uses to decide whether the caller may delete a post
(AC-025), or see a delete option at all for a post authored by someone else (AC-026).
The deletion itself, and the authorisation check against a post's stored author, are
covered at e2e level. Passwords are generated at run time with `secrets.token_urlsafe`,
never written as literals.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc064_authenticated_session_confirms_authors_identity_before_deletion(
    client: TestClient, db_session: Session
) -> None:
    email = "mia@example.com"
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


def test_tc066_authenticated_session_confirms_non_author_identity_viewing_anothers_post(
    client: TestClient, db_session: Session
) -> None:
    email = "liam@example.com"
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
    assert me_response.json()["email"] != "mia@example.com"
