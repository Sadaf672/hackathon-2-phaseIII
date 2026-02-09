# Phase III: Todo AI Chatbot Specification

## Objective
Implement an AI-powered chatbot that enables users to manage their tasks using natural language commands. The chatbot will integrate with the existing task management system and provide a conversational interface for all task operations.

## Requirements
- AI chatbot using natural language for task management (add, list, complete, delete, update)
- Use Cohere API key (not OpenAI) for language processing
- Adapt OpenAI Agents SDK for Cohere or use Cohere's agent capabilities
- MCP server with 5 tools: add_task, list_tasks, complete_task, delete_task, update_task
- Stateless chat endpoint POST /api/{user_id}/chat
- Persist conversation history in Neon DB (Conversation + Message tables)
- Agent intelligently chooses/chains tools
- Friendly confirmations + error handling
- Chatbot can tell about logged-in user (email, name from Better Auth)
- Frontend: Chat icon in dashboard → opens ChatKit UI
- Full integration with existing auth and DB
- Support English + basic Urdu commands
- Conversation state in DB for persistence

## Architecture Diagram
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend        │    │   External      │
│   (Next.js)     │◄──►│   (FastAPI)      │◄──►│   (Cohere API)  │
└─────────┬───────┘    └─────────┬────────┘    └─────────────────┘
          │                      │
          │                      │
          ▼                      ▼
┌─────────────────┐    ┌──────────────────┐
│ Chat UI         │    │ Chat Endpoint    │
│ (ChatKit)       │    │ /api/{user_id}/  │
└─────────────────┘    │ chat            │
                       └─────────┬────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │   MCP Server          │
                    │ (5 tools: add, list,  │
                    │  complete, delete,    │
                    │  update)             │
                    └─────────┬─────────────┘
                              │
                              ▼
                    ┌─────────────────────────┐
                    │   Database              │
                    │ (Neon PostgreSQL)       │
                    │ (Conversation, Message,│
                    │  Task tables)          │
                    └─────────────────────────┘
```

## Database Models

### New Tables
```sql
-- Conversations table
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    title VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Messages table
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'user' or 'assistant'
    content TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);
```

### Integration with Existing Tables
- Leverage existing `tasks` table for task operations
- Leverage existing `users` table for user identification

## API Endpoint
```
POST /api/{user_id}/chat
Headers:
  Authorization: Bearer <jwt_token>
  Content-Type: application/json

Request Body:
{
  "message": "Natural language command",
  "conversation_id": "UUID (optional, creates new if not provided)"
}

Response:
{
  "response": "AI response to the user",
  "conversation_id": "UUID of the conversation",
  "tool_used": "Name of the tool used (if any)",
  "tool_result": "Result of the tool execution (if any)"
}
```

## MCP Tools

### 1. add_task
- **Description**: Adds a new task to the user's task list
- **Parameters**:
  - title (string): Task title
  - description (string, optional): Task description
  - due_date (string, optional): Due date in ISO format
- **Returns**: Created task object with ID

### 2. list_tasks
- **Parameters**:
  - status (string, optional): Filter by status ('all', 'pending', 'completed')
  - limit (integer, optional): Number of tasks to return
  - offset (integer, optional): Offset for pagination
- **Returns**: Array of task objects

### 3. complete_task
- **Parameters**:
  - task_id (string): ID of the task to complete
- **Returns**: Updated task object

### 4. delete_task
- **Parameters**:
  - task_id (string): ID of the task to delete
- **Returns**: Boolean indicating success

### 5. update_task
- **Parameters**:
  - task_id (string): ID of the task to update
  - title (string, optional): New title
  - description (string, optional): New description
  - due_date (string, optional): New due date
  - status (string, optional): New status
- **Returns**: Updated task object

## Agent Behavior
- Analyzes user input to determine intent
- Selects appropriate tool(s) to execute the request
- Chains multiple tools when needed (e.g., list tasks then update a specific one)
- Handles errors gracefully and provides informative responses
- Maintains conversation context for follow-up questions
- Recognizes both English and basic Urdu commands

## Conversation Flow
1. User sends a message to the chat endpoint
2. System validates JWT token and extracts user_id
3. AI agent processes the message and determines intent
4. Agent selects appropriate tool(s) and executes them
5. Tool results are processed and formatted into a natural language response
6. Response is sent back to the user
7. Both user message and AI response are stored in the messages table
8. Conversation context is maintained for future interactions

## Natural Language Examples

### English Commands
- "Add a task to buy groceries"
- "Show me my pending tasks"
- "Mark task #3 as completed"
- "Update the deadline for 'Project Report' to tomorrow"
- "Delete the meeting note task"
- "How many tasks do I have left?"

### Urdu Commands
- " grocery خریدنے کا کام شامل کریں"
- "میرے زیر التوا کام دکھائیں"
- "کام #3 کو مکمل شدہ کے طور پر نشان زد کریں"

## Integration with Phase II
- Leverages existing authentication system (Better Auth)
- Uses existing task management functions
- Integrates with existing database schema
- Maintains consistent user experience with the dashboard
- Reuses existing UI components where possible

## Environment Variables
- `COHERE_API_KEY`: API key for Cohere service
- `DATABASE_URL`: Connection string for Neon PostgreSQL
- `BETTER_AUTH_SECRET`: Secret for JWT validation
- `BETTER_AUTH_URL`: Base URL for Better Auth

## Deliverables
1. Backend API endpoint for chat functionality
2. MCP server with 5 task management tools
3. Database schema for conversation history
4. Frontend chat UI component
5. Integration with existing authentication
6. Documentation for setup and deployment

## Setup & Run Commands
```bash
# Backend setup
cd backend
pip install -r requirements.txt
export COHERE_API_KEY="your_cohere_api_key_here"
uvicorn main:app --reload

# Frontend setup
cd frontend
npm install
npm run dev
```

## Testing Strategy
- Unit tests for individual tools
- Integration tests for API endpoints
- End-to-end tests for conversation flow
- Natural language processing accuracy tests
- Authentication integration tests