import os
os.environ.setdefault("SECRET_KEY", "test-secret")
os.environ.setdefault("ADMIN_SETUP_TOKEN", "setup-123")

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_register_and_login_user():
    # Register
    r = client.post("/auth/register", json={
        "name": "Test User",
        "email": "user@example.com",
        "password": "password123"
    })
    assert r.status_code == 200, r.text
    token = r.json()["access_token"]
    assert token

    # Login (user)
    r2 = client.post("/auth/login", json={"email": "user@example.com", "password": "password123"})
    assert r2.status_code == 200
    assert r2.json()["role"] == "user"


def test_admin_bootstrap_and_login():
    # Bootstrap admin
    r = client.post(
        "/auth/admin/bootstrap",
        headers={"X-ADMIN-SETUP-TOKEN": "setup-123"},
        json={"email": "admin@example.com", "password": "verystrongpassword"},
    )
    # Bootstrap can be called once; if already exists, allow 409
    assert r.status_code in (200, 409)

    # Admin login requires header
    r2 = client.post(
        "/auth/admin/login",
        headers={"X-ADMIN-SETUP-TOKEN": "setup-123"},
        json={"email": "admin@example.com", "password": "verystrongpassword"},
    )
    assert r2.status_code == 200
    assert r2.json()["role"] == "admin"
