import re

from ..backend_client import BackendError
from ..context import RequestContext
from ..schemas import ChatMessage
from ..tools import TOOLS, execute_tool, run_propose_sale
from .base import ChatResult

# Keyword routing (English + common Nepali/romanized terms) to a read tool.
_ROUTES: list[tuple[tuple[str, ...], str]] = [
    (("low stock", "kam", "sakiyo", "reorder", "out of stock"), "get_inventory_low"),
    (("stock", "inventory", "product", "saman"), "get_inventory"),
    (("udhar", "credit", "owe", "owes", "kasle", "baki", "lenu"), "get_credit"),
    (("sales", "sale ", "total sale", "bikri", "becheko", "revenue", "kati bhayo", "how much did i sell"), "get_sales"),
    (("expense", "kharcha", "spent", "spend", "cost"), "get_expenses"),
    (("supplier", "vendor", "aapurti", "payable"), "get_suppliers"),
]

_SALE_HINTS = ("sell", "record a sale", "record sale", "make a sale", "bech", "lagyo")
_CREDIT_WORDS = ("credit", "udhar", "udharo")
_UNIT = r"(?:kg|kilo|packet|pcs|piece|pieces|l|litre|liter|bottle|bag|bags|unit|units)?"

_HELP = (
    "I can answer questions about your business data. Try asking about:\n"
    "- Low stock / inventory (e.g. \"kun saman kam cha?\")\n"
    "- Who owes you credit (udhar)\n"
    "- Today's sales\n"
    "- Expenses or supplier balances\n"
    "Or tell me to record a sale, e.g. \"sell 5 kg rice to Ram on credit\"."
)


def _route(text: str) -> str | None:
    lowered = text.lower()
    for keywords, route in _ROUTES:
        if any(k in lowered for k in keywords):
            return route
    return None


def _parse_sale(text: str) -> dict | None:
    low = text.strip().lower()
    qty = re.search(r"(\d+(?:\.\d+)?)", low)
    if not qty:
        return None
    quantity = float(qty.group(1))
    credit = any(w in low for w in _CREDIT_WORDS)
    customer = None
    product = None

    # Nepali: "<name> le <qty> <unit?> <product> udharo/lagyo"
    m = re.match(rf"\s*([a-z ]+?)\s+le\s+\d+(?:\.\d+)?\s*{_UNIT}\s+([a-z ]+?)\s*(?:udharo|udhar|lagyo|credit|cash|$)", low)
    if m:
        customer = m.group(1).strip().title()
        product = m.group(2).strip()
    else:
        # English: "... <qty> <unit?> <product> [to/for <customer>] [on credit]"
        m2 = re.search(
            rf"\d+(?:\.\d+)?\s*{_UNIT}\s+(?:of\s+)?([a-z ]+?)(?:\s+(?:to|for|lai)\s+([a-z ]+?))?(?:\s+(?:on\s+)?(?:credit|udhar|udharo|cash))?\s*$",
            low,
        )
        if m2:
            product = m2.group(1).strip()
            if m2.group(2):
                customer = m2.group(2).strip().title()

    if product:
        product = re.sub(r"\b(to|for|lai|on|the|a|an)\b.*$", "", product).strip()
    if not product:
        return None

    payload: dict = {
        "items": [{"product_name": product, "quantity": quantity}],
        "payment_method": "credit" if credit else "cash",
    }
    if customer:
        payload["customer_name"] = customer
    return payload


class StubOrchestrator:
    """
    Offline, deterministic orchestrator. Routes read questions to one tool, and
    recognises a sale instruction to propose a confirm-to-record action. Lets the
    service run and be tested with no LLM key; mirrors the real provider's contract.
    """

    async def run(
        self,
        messages: list[ChatMessage],
        context: RequestContext,
        backend,
    ) -> ChatResult:
        last_user = next((m.content for m in reversed(messages) if m.role == "user"), "")
        low = last_user.lower()

        if any(h in low for h in _SALE_HINTS):
            parsed = _parse_sale(last_user)
            if parsed is None:
                return ChatResult(
                    reply="To record a sale I need the product and quantity. "
                    "Try: \"sell 5 kg rice to Ram on credit\".",
                    tools_used=[],
                    grounded=False,
                )
            try:
                proposal = await run_propose_sale(context, backend, parsed)
            except BackendError as exc:
                if exc.status_code in (400, 409):
                    return ChatResult(reply=str(exc), tools_used=["propose_sale"], grounded=True)
                raise
            return ChatResult(
                reply=_format_proposal(proposal),
                tools_used=["propose_sale"],
                grounded=True,
                action=proposal,
            )

        route = _route(last_user)
        if route is None:
            return ChatResult(reply=_HELP, tools_used=[], grounded=False)

        tool_name, args = ("get_inventory", {"only_low_stock": True}) if route == "get_inventory_low" else (route, {})
        result = await execute_tool(tool_name, context, backend, args)
        return ChatResult(reply=TOOLS[tool_name].format(result), tools_used=[tool_name], grounded=True)


def _format_proposal(proposal: dict) -> str:
    preview = proposal.get("preview", {})
    total = preview.get("total")
    credit = preview.get("creditAmount") or 0
    reply = f"Ready to record: {preview.get('title', 'a sale')}. Total NPR {total}."
    if float(credit) > 0:
        reply += f" NPR {credit} will be added to the customer's credit."
    return reply + " Please review and confirm below."
