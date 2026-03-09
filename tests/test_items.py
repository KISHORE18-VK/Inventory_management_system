from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def _get_admin_token():
    # login admin created in previous test (order-independent in simple run)
    r = client.post(
        "/auth/admin/login",
        headers={"X-ADMIN-SETUP-TOKEN": "setup-123"},
        json={"email": "admin@example.com", "password": "verystrongpassword"},
    )
    if r.status_code != 200:
        # Try bootstrap
        client.post(
            "/auth/admin/bootstrap",
            headers={"X-ADMIN-SETUP-TOKEN": "setup-123"},
            json={"email": "admin@example.com", "password": "verystrongpassword"},
        )
        r = client.post(
            "/auth/admin/login",
            headers={"X-ADMIN-SETUP-TOKEN": "setup-123"},
            json={"email": "admin@example.com", "password": "verystrongpassword"},
        )
    return r.json()["access_token"]


def test_items_crud_flow():
    token = _get_admin_token()
    headers = {"Authorization": f"Bearer {token}"}

    # Create item
    r = client.post(
        "/items/",
        headers=headers,
        json={"item_name": "Laptop", "category": "Electronics", "price": 1000, "vendor": "Dell", "quantity": 2},
    )
    assert r.status_code == 201, r.text
    item_id = r.json()["id"]

    # Read list as admin
    r2 = client.get("/items/", headers=headers)
    assert r2.status_code == 200
    assert any(i["id"] == item_id for i in r2.json())

    # Update item
    r3 = client.put(
        f"/items/{item_id}",
        headers=headers,
        json={"item_name": "Laptop Pro", "category": "Electronics", "price": 1200, "vendor": "Dell"},
    )
    assert r3.status_code == 200
    assert r3.json()["item_name"] == "Laptop Pro"

    # Update stock
    r4 = client.post(
        f"/items/{item_id}/stock",
        headers=headers,
        json={"operation": "add", "quantity": 3},
    )
    assert r4.status_code == 200
    assert r4.json()["quantity"] == 5

    # Delete
    r5 = client.delete(f"/items/{item_id}", headers=headers)
    assert r5.status_code == 204
