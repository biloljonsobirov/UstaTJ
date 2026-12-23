from fastapi.testclient import TestClient


def register(client: TestClient, **overrides):
    payload = {
        "email": "client@example.com",
        "password": "password12",
        "full_name": "Тест Клиент",
        "phone": "+992900000001",
        "city": "Душанбе",
        "role": "client",
    }
    payload.update(overrides)
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 200, response.text
    return response.json()


def test_admin_local_email_can_login(client: TestClient):
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@ustatj.local", "password": "change-me-admin-password"},
    )
    assert response.status_code == 200, response.text
    assert response.json()["role"] == "admin"


def test_cyrillic_search_finds_plumber(client: TestClient):
    response = client.get("/api/specialists", params={"q": "сантехник", "city": "Душанбе"})
    assert response.status_code == 200
    names = [item["full_name"] for item in response.json()]
    assert "Фарход Рахимов" in names


def test_unverified_specialist_hidden_from_public_catalog(client: TestClient):
    register(
        client,
        email="master@example.com",
        full_name="Новый Мастер",
        role="specialist",
        category="Сантехника",
        title="Сантехник",
    )
    catalog = client.get("/api/specialists").json()
    names = [item["full_name"] for item in catalog]
    assert "Новый Мастер" not in names
    assert all(item["verified"] for item in catalog)


def test_reviews_count_matches_actual_reviews(client: TestClient):
    detail = client.get("/api/specialists/1").json()
    assert detail["reviews_count"] == len(detail["reviews"])
    listing = client.get("/api/specialists").json()
    plumber = next(item for item in listing if item["id"] == 1)
    assert plumber["reviews_count"] == len(detail["reviews"])
    assert plumber["reviews_count"] == 128


def test_new_specialist_starts_without_fake_rating(client: TestClient):
    register(
        client,
        email="fresh@example.com",
        full_name="Свежий Мастер",
        role="specialist",
        category="Уборка",
        title="Клинер",
    )
    admin = client.post(
        "/api/auth/login",
        json={"email": "admin@ustatj.local", "password": "change-me-admin-password"},
    )
    assert admin.status_code == 200
    pending = client.get("/api/admin/specialists", params={"verified": "false"})
    assert pending.status_code == 200
    newbie = next(item for item in pending.json() if item["full_name"] == "Свежий Мастер")
    assert newbie["rating"] == 0
    assert newbie["reviews_count"] == 0


def test_profile_update_syncs_specialist_card(client: TestClient):
    register(
        client,
        email="sync@example.com",
        full_name="Старое Имя",
        role="specialist",
        city="Душанбе",
        category="Ремонт",
        title="Мастер",
    )
    client.post("/api/auth/login", json={"email": "admin@ustatj.local", "password": "change-me-admin-password"})
    pending = client.get("/api/admin/specialists", params={"verified": "false"}).json()
    specialist_id = next(item["id"] for item in pending if item["full_name"] == "Старое Имя")
    verify = client.patch(f"/api/admin/specialists/{specialist_id}/verify")
    assert verify.status_code == 200

    client.post("/api/auth/login", json={"email": "sync@example.com", "password": "password12"})
    updated = client.patch(
        "/api/auth/me",
        json={"full_name": "Новое Имя", "phone": "+992900000111", "city": "Худжанд"},
    )
    assert updated.status_code == 200
    detail = client.get(f"/api/specialists/{specialist_id}").json()
    assert detail["full_name"] == "Новое Имя"
    assert detail["city"] == "Худжанд"


def test_specialist_sees_and_updates_incoming_orders(client: TestClient):
    register(client, email="buyer@example.com", full_name="Покупатель")
    order = client.post(
        "/api/orders",
        json={
            "specialist_id": 1,
            "service": "Сантехник, аварийный выезд",
            "city": "Душанбе",
            "message": "Течёт кран",
        },
    )
    assert order.status_code == 200, order.text
    order_id = order.json()["id"]

    client.post("/api/auth/logout")
    # Seeded specialists have no login. Create a verified specialist with account via admin path:
    register(
        client,
        email="pro@example.com",
        full_name="Мастер Заказов",
        role="specialist",
        category="Сантехника",
        title="Сантехник",
    )
    client.post("/api/auth/login", json={"email": "admin@ustatj.local", "password": "change-me-admin-password"})
    pending = client.get("/api/admin/specialists", params={"verified": "false"}).json()
    specialist_id = next(item["id"] for item in pending if item["full_name"] == "Мастер Заказов")
    client.patch(f"/api/admin/specialists/{specialist_id}/verify")

    client.post("/api/auth/login", json={"email": "buyer@example.com", "password": "password12"})
    created = client.post(
        "/api/orders",
        json={
            "specialist_id": specialist_id,
            "service": "Сантехник",
            "city": "Душанбе",
            "message": "Нужен выезд",
        },
    )
    assert created.status_code == 200, created.text
    incoming_id = created.json()["id"]

    client.post("/api/auth/login", json={"email": "pro@example.com", "password": "password12"})
    incoming = client.get("/api/orders")
    assert incoming.status_code == 200
    ids = [item["id"] for item in incoming.json()]
    assert incoming_id in ids

    accepted = client.patch(f"/api/orders/{incoming_id}", json={"status": "accepted"})
    assert accepted.status_code == 200, accepted.text
    assert accepted.json()["status"] == "accepted"

    # Original seeded order should stay invisible to this specialist
    assert order_id not in ids


def test_cannot_order_unverified_specialist(client: TestClient):
    register(
        client,
        email="hidden@example.com",
        full_name="Скрытый Мастер",
        role="specialist",
        category="Авто",
        title="Автоэлектрик",
    )
    client.post("/api/auth/login", json={"email": "admin@ustatj.local", "password": "change-me-admin-password"})
    pending = client.get("/api/admin/specialists", params={"verified": "false"}).json()
    specialist_id = next(item["id"] for item in pending if item["full_name"] == "Скрытый Мастер")

    register(client, email="buyer2@example.com", full_name="Клиент Два")
    response = client.post(
        "/api/orders",
        json={
            "specialist_id": specialist_id,
            "service": "Диагностика",
            "city": "Душанбе",
            "message": "Не заводится",
        },
    )
    assert response.status_code == 404
