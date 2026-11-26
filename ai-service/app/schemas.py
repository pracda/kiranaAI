from typing import Literal

from pydantic import BaseModel, Field, model_validator


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    """Either a single `message` or a full `messages` history may be supplied."""

    messages: list[ChatMessage] = Field(default_factory=list)
    message: str | None = None

    @model_validator(mode="after")
    def _ensure_input(self) -> "ChatRequest":
        if not self.messages and not (self.message and self.message.strip()):
            raise ValueError("Provide `message` or a non-empty `messages` list.")
        if self.message and self.message.strip():
            self.messages = [*self.messages, ChatMessage(role="user", content=self.message.strip())]
        return self


class ChatResponse(BaseModel):
    reply: str
    tools_used: list[str] = Field(default_factory=list)
    provider: str
    grounded: bool
    # A proposed write action awaiting the owner's confirmation (or None).
    action: dict | None = None
