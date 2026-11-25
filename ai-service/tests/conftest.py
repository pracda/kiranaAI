import os

# Force the offline stub provider for tests, regardless of any ANTHROPIC key in
# the environment. Must be set before the app (and its cached settings) import.
os.environ["KIRANA_AI_PROVIDER"] = "stub"
os.environ["KIRANA_AI_BACKEND_URL"] = "http://localhost:8080"

import pytest
from fastapi.testclient import TestClient

from app.main import app

AUTH_HEADERS = {"Authorization": "Bearer test-token", "X-Business-Id": "biz-123"}


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)
