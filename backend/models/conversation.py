from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime
from enum import Enum


class RoleEnum(str, Enum):
    user = "user"
    assistant = "assistant"


class MessageBase(SQLModel):
    role: RoleEnum
    content: str
    timestamp: Optional[datetime] = Field(default_factory=datetime.utcnow)


class Message(MessageBase, table=True):
    id: int = Field(primary_key=True)
    conversation_id: int = Field(foreign_key="conversation.id")
    conversation: "Conversation" = Relationship(back_populates="messages")


class ConversationBase(SQLModel):
    user_id: str
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default_factory=datetime.utcnow)


class Conversation(ConversationBase, table=True):
    id: int = Field(primary_key=True)
    messages: List[Message] = Relationship(back_populates="conversation")


class MessageCreate(MessageBase):
    pass


class ConversationCreate(ConversationBase):
    pass