"""
Business-data tools the assistant may call. Each tool's input schema contains
only non-tenant parameters — the business and user are taken from the request
context and forwarded to the backend, so the model can never point a tool at a
different business. Backend figures are authoritative; tools never invent data.
"""
from dataclasses import dataclass
from typing import Any, Awaitable, Callable

from .backend_client import BackendClient
from .context import RequestContext


def npr(amount: float) -> str:
    return f"NPR {amount:,.0f}"


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    input_schema: dict
    run: Callable[[RequestContext, BackendClient, dict], Awaitable[dict]]
    format: Callable[[dict], str]


# --- inventory ---

async def _run_inventory(ctx: RequestContext, backend: BackendClient, args: dict) -> dict:
    products = await backend.list_products(ctx)
    only_low = bool(args.get("only_low_stock"))
    rows = [p for p in products if p.get("status") != "IN_STOCK"] if only_low else products
    return {
        "only_low_stock": only_low,
        "count": len(rows),
        "products": [
            {
                "name": p.get("name"),
                "unit": p.get("unit"),
                "stock": p.get("stock"),
                "status": p.get("status"),
                "selling_price": p.get("sellingPrice"),
            }
            for p in rows
        ],
    }


def _fmt_inventory(result: dict) -> str:
    rows = result["products"]
    if not rows:
        return "No low-stock products." if result["only_low_stock"] else "No products recorded yet."
    label = "low on stock" if result["only_low_stock"] else "in your inventory"
    lines = [f"- {r['name']} ({r['unit']}): {r['stock']} left, {r['status'].replace('_', ' ').lower()}" for r in rows]
    return f"{result['count']} product(s) {label}:\n" + "\n".join(lines)


# --- credit / udhar ---

async def _run_credit(ctx: RequestContext, backend: BackendClient, args: dict) -> dict:
    customers = await backend.list_customers(ctx)
    owing = [c for c in customers if (c.get("outstandingBalance") or 0) > 0]
    total = sum(c.get("outstandingBalance") or 0 for c in owing)
    return {
        "total_outstanding": total,
        "count": len(owing),
        "customers": [{"name": c.get("name"), "outstanding": c.get("outstandingBalance")} for c in owing],
    }


def _fmt_credit(result: dict) -> str:
    if result["count"] == 0:
        return "No customer currently owes you credit (udhar)."
    lines = [f"- {c['name']}: {npr(c['outstanding'])}" for c in result["customers"]]
    return f"{result['count']} customer(s) owe you {npr(result['total_outstanding'])} in total:\n" + "\n".join(lines)


# --- sales ---

async def _run_sales(ctx: RequestContext, backend: BackendClient, args: dict) -> dict:
    sales = await backend.list_sales(ctx)
    total = sum(s.get("total") or 0 for s in sales)
    return {
        "count": len(sales),
        "total": total,
        "sales": [
            {"customer": s.get("customerName"), "amount": s.get("total"), "method": s.get("paymentMethod")}
            for s in sales
        ],
    }


def _fmt_sales(result: dict) -> str:
    if result["count"] == 0:
        return "No sales recorded yet."
    lines = [f"- {s['customer']}: {npr(s['amount'])} ({s['method']})" for s in result["sales"][:8]]
    return f"{result['count']} sale(s) totalling {npr(result['total'])}:\n" + "\n".join(lines)


# --- expenses ---

async def _run_expenses(ctx: RequestContext, backend: BackendClient, args: dict) -> dict:
    expenses = await backend.list_expenses(ctx)
    total = sum(e.get("amount") or 0 for e in expenses)
    return {
        "count": len(expenses),
        "total": total,
        "expenses": [{"title": e.get("title"), "amount": e.get("amount")} for e in expenses],
    }


def _fmt_expenses(result: dict) -> str:
    if result["count"] == 0:
        return "No expenses recorded yet."
    lines = [f"- {e['title']}: {npr(e['amount'])}" for e in result["expenses"][:8]]
    return f"{result['count']} expense(s) totalling {npr(result['total'])}:\n" + "\n".join(lines)


# --- suppliers ---

async def _run_suppliers(ctx: RequestContext, backend: BackendClient, args: dict) -> dict:
    suppliers = await backend.list_suppliers(ctx)
    total = sum(s.get("balance") or 0 for s in suppliers)
    return {
        "payable_total": total,
        "count": len(suppliers),
        "suppliers": [{"name": s.get("name"), "balance": s.get("balance")} for s in suppliers],
    }


def _fmt_suppliers(result: dict) -> str:
    if result["count"] == 0:
        return "No suppliers recorded yet."
    lines = [f"- {s['name']}: {npr(s['balance'])}" for s in result["suppliers"]]
    return f"You owe {npr(result['payable_total'])} across {result['count']} supplier(s):\n" + "\n".join(lines)


TOOLS: dict[str, Tool] = {
    "get_inventory": Tool(
        name="get_inventory",
        description="List products and stock levels for the current business. "
        "Set only_low_stock=true to return just items that are low or out of stock.",
        input_schema={
            "type": "object",
            "properties": {
                "only_low_stock": {"type": "boolean", "description": "Only low/out-of-stock items."}
            },
        },
        run=_run_inventory,
        format=_fmt_inventory,
    ),
    "get_credit": Tool(
        name="get_credit",
        description="Customers who owe credit (udhar) and how much, for the current business.",
        input_schema={"type": "object", "properties": {}},
        run=_run_credit,
        format=_fmt_credit,
    ),
    "get_sales": Tool(
        name="get_sales",
        description="Recent sales and their total for the current business.",
        input_schema={"type": "object", "properties": {}},
        run=_run_sales,
        format=_fmt_sales,
    ),
    "get_expenses": Tool(
        name="get_expenses",
        description="Recent expenses and their total for the current business.",
        input_schema={"type": "object", "properties": {}},
        run=_run_expenses,
        format=_fmt_expenses,
    ),
    "get_suppliers": Tool(
        name="get_suppliers",
        description="Suppliers and outstanding payable balances for the current business.",
        input_schema={"type": "object", "properties": {}},
        run=_run_suppliers,
        format=_fmt_suppliers,
    ),
}


# --- write-action proposal (owner confirms before anything changes) ---

PROPOSE_SALE_SPEC = {
    "name": "propose_sale",
    "description": "Propose recording a sale for the owner to confirm. This does NOT "
    "record anything — it returns a priced preview the owner must approve. Use when the "
    "user wants to sell/record items. The backend prices it and checks stock.",
    "input_schema": {
        "type": "object",
        "properties": {
            "customer_name": {"type": "string", "description": "Customer name, if on credit or named."},
            "payment_method": {
                "type": "string",
                "enum": ["cash", "qr", "bank", "credit"],
                "description": "How it is paid; 'credit' is udhar.",
            },
            "items": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "product_name": {"type": "string"},
                        "quantity": {"type": "number"},
                    },
                    "required": ["product_name", "quantity"],
                },
            },
        },
        "required": ["items", "payment_method"],
    },
}


async def run_propose_sale(ctx: RequestContext, backend: BackendClient, args: dict) -> dict:
    body: dict = {
        "items": [
            {"productName": it.get("product_name"), "quantity": it.get("quantity")}
            for it in args.get("items", [])
        ],
        "paymentMethod": args.get("payment_method", "cash"),
    }
    if args.get("customer_name"):
        body["customerName"] = args["customer_name"]
    return await backend.propose_sale(ctx, body)


def anthropic_tool_specs() -> list[dict]:
    specs = [{"name": t.name, "description": t.description, "input_schema": t.input_schema} for t in TOOLS.values()]
    specs.append(PROPOSE_SALE_SPEC)
    return specs


async def execute_tool(name: str, ctx: RequestContext, backend: BackendClient, args: dict) -> dict:
    if name == "propose_sale":
        return await run_propose_sale(ctx, backend, args or {})
    tool = TOOLS.get(name)
    if tool is None:
        return {"error": f"Unknown tool: {name}"}
    return await tool.run(ctx, backend, args or {})
