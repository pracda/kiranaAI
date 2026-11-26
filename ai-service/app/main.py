from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .backend_client import BackendClient, BackendError
from .config import Settings, get_settings
from .context import RequestContext, request_context
from .orchestrator import build_orchestrator
from .schemas import ChatRequest, ChatResponse

app = FastAPI(title="kiranaAI AI service", version="0.1.0")

_settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=_settings.cors_origin_list(),
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Business-Id"],
)


@app.get("/health")
async def health(settings: Settings = Depends(get_settings)) -> dict:
    return {"status": "ok", "provider": settings.resolved_provider()}


@app.post("/ai/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    context: RequestContext = Depends(request_context),
    settings: Settings = Depends(get_settings),
) -> ChatResponse:
    backend = BackendClient(settings)
    orchestrator = build_orchestrator(settings)
    try:
        result = await orchestrator.run(request.messages, context, backend)
    except BackendError as exc:
        if exc.status_code in (401, 403):
            raise HTTPException(status_code=403, detail="Not authorized to read this business's data.")
        raise HTTPException(status_code=502, detail="The business backend is unavailable.")
    return ChatResponse(
        reply=result.reply,
        tools_used=result.tools_used,
        provider=settings.resolved_provider(),
        grounded=result.grounded,
        action=result.action,
    )
