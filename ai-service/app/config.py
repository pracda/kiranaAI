from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Service configuration, from environment variables (prefix KIRANA_AI_)."""

    model_config = SettingsConfigDict(env_prefix="KIRANA_AI_", env_file=".env")

    # The Java backend the AI tools call. The AI service never touches the DB.
    backend_url: str = "http://localhost:8080"
    backend_timeout_seconds: float = 15.0

    # LLM provider. When no API key is set, the offline rule-based stub is used,
    # so the service runs and is testable without network or a key.
    anthropic_api_key: str | None = None
    model: str = "claude-3-5-sonnet-latest"
    max_tokens: int = 1024
    # "auto" picks anthropic when a key is present, else the stub. Override with
    # "anthropic" or "stub".
    provider: str = "auto"

    cors_origins: str = "http://localhost:8081,http://localhost:3000,http://localhost:19006"

    def resolved_provider(self) -> str:
        if self.provider != "auto":
            return self.provider
        return "anthropic" if self.anthropic_api_key else "stub"

    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
