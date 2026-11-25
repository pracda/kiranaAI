import respx
from httpx import Response

from .conftest import AUTH_HEADERS

BACKEND = "http://localhost:8080"

PRODUCTS = [
    {"id": "p1", "name": "Rice", "unit": "25 kg", "stock": 42, "status": "IN_STOCK", "sellingPrice": 1800},
    {"id": "p2", "name": "Cooking oil", "unit": "1 L", "stock": 4, "status": "LOW_STOCK", "sellingPrice": 220},
]
CUSTOMERS = [
    {"id": "c1", "name": "Ram Sharma", "outstandingBalance": 8750},
    {"id": "c2", "name": "Hari", "outstandingBalance": 0},
]


@respx.mock
def test_low_stock_question_is_grounded(client):
    route = respx.get(f"{BACKEND}/api/v1/products").mock(return_value=Response(200, json=PRODUCTS))

    res = client.post("/ai/chat", json={"message": "kun saman kam cha?"}, headers=AUTH_HEADERS)
    assert res.status_code == 200
    body = res.json()

    assert body["grounded"] is True
    assert body["tools_used"] == ["get_inventory"]
    assert "Cooking oil" in body["reply"]
    assert "Rice" not in body["reply"]  # only low-stock items

    # Tenant context is forwarded to the backend, not taken from the model.
    sent = route.calls.last.request
    assert sent.headers["X-Business-Id"] == "biz-123"
    assert sent.headers["Authorization"] == "Bearer test-token"


@respx.mock
def test_credit_question_lists_debtors(client):
    respx.get(f"{BACKEND}/api/v1/customers").mock(return_value=Response(200, json=CUSTOMERS))

    res = client.post("/ai/chat", json={"message": "who owes me udhar?"}, headers=AUTH_HEADERS)
    body = res.json()
    assert body["tools_used"] == ["get_credit"]
    assert "Ram Sharma" in body["reply"]
    assert "NPR 8,750" in body["reply"]
    assert "Hari" not in body["reply"]  # settled customers excluded


@respx.mock
def test_backend_forbidden_maps_to_403(client):
    respx.get(f"{BACKEND}/api/v1/products").mock(return_value=Response(403, json={"message": "nope"}))

    res = client.post("/ai/chat", json={"message": "show my stock"}, headers=AUTH_HEADERS)
    assert res.status_code == 403
