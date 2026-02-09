"""
Chat endpoint for the Todo AI Chatbot
Handles stateless chat requests and manages conversation persistence
"""

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from agents.todo_agent import TodoAgent
from models.conversation import Conversation, Message, RoleEnum as Role
from db import engine
from sqlmodel import Session, select
from datetime import datetime
from auth import get_current_user


router = APIRouter(prefix="/api/{user_id}", tags=["chat"])


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None


class ChatResponse(BaseModel):
    response: str
    conversation_id: int
    message_id: int


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    user_id: str,
    request: ChatRequest,
    current_user_id: str = Depends(get_current_user)
):
    """
    Main chat endpoint that processes user messages and returns AI responses
    """
    print(f"[DEBUG] Received chat request for user_id: {user_id}")
    print(f"[DEBUG] Current authenticated user_id from JWT: {current_user_id}")

    # Verify that the user_id in the path matches the authenticated user
    if user_id != current_user_id:
        print(f"[DEBUG] User ID mismatch: path={user_id}, auth={current_user_id}")
        raise HTTPException(status_code=403, detail="Forbidden: Invalid user ID")

    print(f"[DEBUG] User ID validation passed for user: {user_id}")

    try:
        # Get or create conversation
        conversation = None
        if request.conversation_id:
            # Try to get existing conversation
            with Session(engine) as session:
                conversation = session.get(Conversation, request.conversation_id)
                if not conversation or conversation.user_id != user_id:
                    raise HTTPException(status_code=404, detail="Conversation not found")
        else:
            # Create new conversation
            with Session(engine) as session:
                conversation = Conversation(user_id=user_id)
                session.add(conversation)
                session.commit()
                session.refresh(conversation)

        # Save user message to conversation
        with Session(engine) as session:
            user_message = Message(
                conversation_id=conversation.id,
                role=Role.user,
                content=request.message,
                timestamp=datetime.utcnow()
            )
            session.add(user_message)
            session.commit()
            session.refresh(user_message)

            print(f"[DEBUG] Saved user message: {request.message}")

            # Initialize the AI agent and process the message
            try:
                print("[DEBUG] Initializing AI agent...")
                agent = TodoAgent()
                print("[DEBUG] Processing message with agent...")
                ai_response = agent.process_message(request.message, user_id)
                print(f"[DEBUG] AI response: {ai_response}")
            except ValueError as e:
                # Handle cases where the agent can't be initialized (e.g., missing API key)
                print(f"Error initializing AI agent: {e}")
                ai_response = "I'm sorry, but I'm currently experiencing technical difficulties. Please try again later."
            except Exception as e:
                print(f"Unexpected error in AI processing: {e}")
                ai_response = "I'm sorry, but I'm currently experiencing technical difficulties. Please try again later."

            # Save AI response to conversation
            ai_message = Message(
                conversation_id=conversation.id,
                role=Role.assistant,
                content=ai_response,
                timestamp=datetime.utcnow()
            )
            session.add(ai_message)
            session.commit()
            session.refresh(ai_message)

            return ChatResponse(
                response=ai_response,
                conversation_id=conversation.id,
                message_id=ai_message.id
            )
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        # Handle any other errors
        print(f"Error in chat endpoint: {e}")
        raise HTTPException(
            status_code=500,
            detail="An error occurred while processing your request. Please try again."
        )






