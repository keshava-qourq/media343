"""US-009: Edit my own post.

No post-editing endpoint exists in the approved architecture; the reviewed cases for
this sprint instead exercise the session API (/auth/login, /me) that establishes the
identity the application later uses to decide whether the caller may edit a post, or
see an edit option at all. The edit itself, and the authorisation check against a
post's stored author, are covered at e2e level. Passwords are generated at run time
with `secrets.token_urlsafe`, never written as literals.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc039_author_authenticates_and_her_identity_is_established(
    client: TestClient, db_session: Session
) -> None:
    email = "maria@example.com"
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


def test_tc043_non_author_authenticates_and_his_identity_is_established(
    client: TestClient, db_session: Session
) -> None:
    email = "carlos@example.com"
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
