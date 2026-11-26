import json

import anthropic

from ..backend_client import BackendClient, BackendError
from ..config import Settings
from ..context import RequestContext
from ..schemas import ChatMessage
from ..tools import anthropic_tool_specs, execute_tool
from .base import ChatResult, SYSTEM_PROMPT

_MAX_TURNS = 5


class AnthropicOrchestrator:
    """
    Claude-backed orchestrator with a tool-use loop. The model only chooses which
    read tool to call and its non-tenant arguments; the business and user come from
    the request context and are injected server-side when the tool runs.
    """

    def __init__(self, settings: Settings):
        self._client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
        self._model = settings.model
        self._max_tokens = settings.max_tokens

    async def run(
        self,
        messages: list[ChatMessage],
        context: RequestContext,
        backend: BackendClient,
    ) -> ChatResult:
        api_messages: list[dict] = [{"role": m.role, "content": m.content} for m in messages]
        tools_used: list[str] = []
        action: dict | None = None

        for _ in range(_MAX_TURNS):
            response = await self._client.messages.create(
                model=self._model,
                max_tokens=self._max_tokens,
                system=SYSTEM_PROMPT,
                tools=anthropic_tool_specs(),
                messages=api_messages,
            )

            if response.stop_reason != "tool_use":
                text = "".join(b.text for b in response.content if b.type == "text").strip()
                return ChatResult(reply=text, tools_used=tools_used, grounded=bool(tools_used), action=action)

            api_messages.append({"role": "assistant", "content": response.content})
            tool_results = []
            for block in response.content:
                if block.type != "tool_use":
                    continue
                tools_used.append(block.name)
                # A validation/clarification error is fed back so the model can ask,
                # rather than failing the whole request.
                try:
                    result = await execute_tool(block.name, context, backend, dict(block.input or {}))
                except BackendError as exc:
                    if exc.status_code in (400, 409):
                        result = {"error": str(exc)}
                    else:
                        raise
                if block.name == "propose_sale" and "error" not in result:
                    action = result
                tool_results.append(
                    {"type": "tool_result", "tool_use_id": block.id, "content": json.dumps(result)}
                )
            api_messages.append({"role": "user", "content": tool_results})

        return ChatResult(
            reply="I couldn't complete that request. Please try rephrasing.",
            tools_used=tools_used,
            grounded=bool(tools_used),
            action=action,
        )
