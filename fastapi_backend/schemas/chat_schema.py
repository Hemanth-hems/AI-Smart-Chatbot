from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    chat_id: int
    message: str = Field(min_length=1)


class ChatResponse(BaseModel):
    reply: str


class MessageResponse(BaseModel):
    role: str
    content: str
    created_at: str | None = None


class ChatHistoryResponse(BaseModel):
    messages: list[MessageResponse]