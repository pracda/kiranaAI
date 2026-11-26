from typing import Any

import httpx

from .config import Settings
from .context import RequestContext


class BackendError(Exception):
    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code


class BackendClient:
    """
    Thin async HTTP client for the Java backend's read endpoints. This is the ONLY
    way the AI service reaches business data — it holds no database credentials and
    runs no queries. Every call forwards the caller's auth + business headers, which
    the backend re-validates for tenant membership.
    """

    def __init__(self, settings: Settings):
        self._base_url = settings.backend_url.rstrip("/")
        self._timeout = settings.backend_timeout_seconds

    async def _get(self, path: str, context: RequestContext) -> Any:
        async with httpx.AsyncClient(base_url=self._base_url, timeout=self._timeout) as client:
            response = await client.get(path, headers=context.auth_headers())
        if response.status_code >= 400:
            raise BackendError(response.status_code, f"Backend {response.status_code} for {path}")
        return response.json()

    async def _post(self, path: str, context: RequestContext, body: dict) -> Any:
        async with httpx.AsyncClient(base_url=self._base_url, timeout=self._timeout) as client:
            response = await client.post(path, headers=context.auth_headers(), json=body)
        if response.status_code >= 400:
            message = f"Backend {response.status_code} for {path}"
            try:
                data = response.json()
                if isinstance(data, dict) and data.get("message"):
                    message = data["message"]
            except Exception:
                pass
            raise BackendError(response.status_code, message)
        return response.json()

    async def propose_sale(self, context: RequestContext, body: dict) -> dict:
        """Ask the backend to validate, price, and stage a sale for confirmation."""
        return await self._post("/api/v1/ai-actions/sales/propose", context, body)

    async def list_products(self, context: RequestContext) -> list[dict]:
        return await self._get("/api/v1/products", context)

    async def list_customers(self, context: RequestContext) -> list[dict]:
        return await self._get("/api/v1/customers", context)

    async def list_sales(self, context: RequestContext) -> list[dict]:
        return await self._get("/api/v1/sales", context)

    async def list_expenses(self, context: RequestContext) -> list[dict]:
        return await self._get("/api/v1/expenses", context)

    async def list_suppliers(self, context: RequestContext) -> list[dict]:
        return await self._get("/api/v1/suppliers", context)
