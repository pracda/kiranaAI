from ..config import Settings
from .base import ChatResult, Orchestrator, SYSTEM_PROMPT
from .stub_provider import StubOrchestrator

__all__ = ["ChatResult", "Orchestrator", "SYSTEM_PROMPT", "build_orchestrator"]


def build_orchestrator(settings: Settings) -> Orchestrator:
    provider = settings.resolved_provider()
    if provider == "anthropic":
        # Imported lazily so the stub path needs no SDK configuration.
        from .anthropic_provider import AnthropicOrchestrator

        return AnthropicOrchestrator(settings)
    return StubOrchestrator()
