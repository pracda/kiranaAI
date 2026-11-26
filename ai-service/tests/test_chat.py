import json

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


PROPOSAL = {
    "id": "act-1",
    "type": "RECORD_SALE",
    "status": "PROPOSED",
    "preview": {"title": "Record a sale", "rows": [], "note": "", "total": 500, "creditAmount": 0},
    "expiresAt": "2026-11-25T12:00:00Z",
    "resultType": None,
    "resultId": None,
}


@respx.mock
def test_sale_instruction_returns_a_proposal(client):
    route = respx.post(f"{BACKEND}/api/v1/ai-actions/sales/propose").mock(
        return_value=Response(201, json=PROPOSAL)
    )

    res = client.post("/ai/chat", json={"message": "sell 5 rice to Ram on cash"}, headers=AUTH_HEADERS)
    body = res.json()

    assert body["tools_used"] == ["propose_sale"]
    assert body["action"]["id"] == "act-1"
    assert body["action"]["status"] == "PROPOSED"

    # The parsed instruction is forwarded to the backend to price and validate.
    sent = json.loads(route.calls.last.request.content)
    assert sent["items"][0]["productName"] == "rice"
    assert sent["items"][0]["quantity"] == 5
    assert sent["paymentMethod"] == "cash"
    assert sent["customerName"] == "Ram"


@respx.mock
def test_proposal_validation_error_asks_to_clarify(client):
    respx.post(f"{BACKEND}/api/v1/ai-actions/sales/propose").mock(
        return_value=Response(400, json={"message": "No product matches \"xyz\". Which product did you mean?"})
    )

    res = client.post("/ai/chat", json={"message": "sell 2 xyz"}, headers=AUTH_HEADERS)
    assert res.status_code == 200
    body = res.json()
    assert body["action"] is None
    assert "which product" in body["reply"].lower()
