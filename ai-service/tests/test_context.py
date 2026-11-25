from .conftest import AUTH_HEADERS


def test_health_reports_stub_provider(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "provider": "stub"}


def test_chat_requires_bearer_token(client):
    res = client.post("/ai/chat", json={"message": "hi"}, headers={"X-Business-Id": "biz-123"})
    assert res.status_code == 401


def test_chat_requires_business_id(client):
    res = client.post("/ai/chat", json={"message": "hi"}, headers={"Authorization": "Bearer t"})
    assert res.status_code == 400


def test_chat_help_when_unmatched(client):
    res = client.post("/ai/chat", json={"message": "hello there"}, headers=AUTH_HEADERS)
    assert res.status_code == 200
    body = res.json()
    assert body["grounded"] is False
    assert body["tools_used"] == []
    assert "business data" in body["reply"].lower()
