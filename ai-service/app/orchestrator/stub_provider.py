from ..backend_client import BackendClient
from ..context import RequestContext
from ..schemas import ChatMessage
from ..tools import TOOLS, execute_tool
from .base import ChatResult

# Keyword routing (English + common Nepali/romanized terms) to a read tool.
_ROUTES: list[tuple[tuple[str, ...], str]] = [
    (("low stock", "kam", "sakiyo", "reorder", "out of stock"), "get_inventory_low"),
    (("stock", "inventory", "product", "saman"), "get_inventory"),
    (("udhar", "credit", "owe", "owes", "kasle", "baki", "lenu"), "get_credit"),
    (("sale", "sales", "bikri", "becheko", "sold", "revenue"), "get_sales"),
    (("expense", "kharcha", "spent", "spend", "cost"), "get_expenses"),
    (("supplier", "vendor", "aapurti", "payable"), "get_suppliers"),
]

_HELP = (
    "I can answer questions about your business data. Try asking about:\n"
    "- Low stock / inventory (e.g. \"kun saman kam cha?\")\n"
    "- Who owes you credit (udhar)\n"
    "- Today's sales\n"
    "- Expenses\n"
    "- Supplier balances"
)


def _route(text: str) -> str | None:
    lowered = text.lower()
    for keywords, route in _ROUTES:
        if any(k in lowered for k in keywords):
            return route
    return None


class StubOrchestrator:
    """
    Offline, deterministic orchestrator: routes a message to one read tool by
    keyword and formats a grounded answer from the backend data. Lets the service
    run and be tested with no LLM key, and mirrors the real provider's contract.
    """

    async def run(
        self,
        messages: list[ChatMessage],
        context: RequestContext,
        backend: BackendClient,
    ) -> ChatResult:
        last_user = next((m.content for m in reversed(messages) if m.role == "user"), "")
        route = _route(last_user)
        if route is None:
            return ChatResult(reply=_HELP, tools_used=[], grounded=False)

        if route == "get_inventory_low":
            tool_name, args = "get_inventory", {"only_low_stock": True}
        else:
            tool_name, args = route, {}

        result = await execute_tool(tool_name, context, backend, args)
        reply = TOOLS[tool_name].format(result)
        return ChatResult(reply=reply, tools_used=[tool_name], grounded=True)
