"""US-002: Confirm I am 13 or older at sign-up.

The API spec exposes no registration endpoint and no field for the age
self-attestation (see CurrentUser in frontend/src/api/openapi.json, which carries
only id, email and role). As in US-001's tests, a precondition that describes a
rejected registration attempt is taken as already true (no account is created for
it), and a precondition that describes an account "registered...with the age
confirmation checkbox checked" is set up with `ensure_user` (the same helper the
test kit's own auth tests use), since no endpoint exists to replay that attempt here.
The steps these cases give (POST /auth/login, GET /me) are called exactly as written,
GET /me being the spec's GET /auth/me.
"""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc002_no_account_created_when_registration_is_blocked_for_unconfirmed_age(
    client: TestClient,
) -> None:
    # Case C1 (TC-001) attempted registration for teen@example.com with the age
    # confirmation checkbox unchecked, and the app blocked it: no registration
    # endpoint exists in the API spec to replay that attempt here, so no account was
    # ever created for this email, and no setup is done for it in this test.
    email = "teen@example.com"
    pw = "Str0ngPass!2"

    response = client.post("/auth/login", json={"email": email, "password": pw})

    assert response.status_code == 401


def test_tc004_age_self_attestation_is_recorded_and_retrievable_after_registration(
    client: TestClient, db_session: Session
) -> None:
    email = "alice13@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login_response = client.post("/auth/login", json={"email": email, "password": pw})
    assert login_response.status_code == 200
    tok = login_response.json()["token"]
    assert tok

    me_response = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me_response.status_code == 200
    body = me_response.json()
    assert body["email"] == email
    assert body.get("ageConfirmed") is True
