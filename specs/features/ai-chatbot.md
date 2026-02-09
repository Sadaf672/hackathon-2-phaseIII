# Phase III: Todo AI Chatbot Specification

## Objective
Implement an AI-powered chatbot that enables users to manage their tasks using natural language commands through a conversational interface.

## Requirements
- AI chatbot using natural language for task management (add, list, complete, delete, update)
- Use Cohere API key (not OpenAI)
- Use OpenAI Agents SDK adapted for Cohere (or Cohere's agent capabilities)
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

## Technology Stack
- Frontend: Next.js App Router + Better Auth + Tailwind
- Backend: FastAPI + SQLModel + Neon PostgreSQL
- AI/ML: Cohere API for natural language processing
- Authentication: Better Auth with JWT (user_id available in every request)
- MCP (Model Context Protocol) server for tool integration
- OpenAI ChatKit for frontend chat interface

## Architecture
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend       │    │   Database      │
│                 │    │                  │    │                 │
│  ┌─────────────┐│    │  ┌─────────────┐ │    │  ┌─────────────┐│
│  │Chat Window  ││◄──►│  │Chat Endpoint│ │◄──►│  │Conversation ││
│  │(ChatKit/UI) ││    │  │             │ │    │  │Messages     ││
│  └─────────────┘│    │  └─────────────┘ │    │  └─────────────┘│
│                 │    │                  │    │                 │
│  ┌─────────────┐│    │  ┌─────────────┐ │    │  ┌─────────────┐│
│  │Better Auth  ││    │  │Cohere Agent │ │    │  │Task Data    ││
│  │Integration  ││◄──►│  │             │ │◄──►│  │             ││
│  └─────────────┘│    │  └─────────────┘ │    │  └─────────────┘│
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │   MCP Tools      │
                       │                  │
                       │  • add_task      │
                       │  • list_tasks    │
                       │  • complete_task │
                       │  • delete_task   │
                       │  • update_task   │
                       └──────────────────┘
```

## Database Models
- **Task (existing)**:
  - id: integer (primary key)
  - title: string
  - description: string (optional)
  - status: string (pending/completed)
  - user_id: string (foreign key to user)
  - created_at: datetime
  - updated_at: datetime

- **Conversation (new)**:
  - id: integer (primary key)
  - user_id: string (foreign key to user)
  - created_at: datetime
  - updated_at: datetime

- **Message (new)**:
  - id: integer (primary key)
  - conversation_id: integer (foreign key to conversation)
  - role: enum (user/assistant)
  - content: text
  - timestamp: datetime

## Chat API Endpoint
- **Method**: POST
- **Path**: /api/{user_id}/chat
- **Request Body**:
  - message: string (the user's natural language command)
  - conversation_id: integer (optional, for continuing existing conversation)
- **Response Body**:
  - response: string (AI-generated response)
  - conversation_id: integer (ID of the conversation)
  - message_id: integer (ID of the message in the conversation)

## MCP Tools Specification
1. **add_task**
   - Purpose: Add a new task for the user
   - Parameters: user_id (string), title (string), description (optional string)
   - Returns: task_id (integer), status (string), title (string), message (string)
   - Example Input: {"user_id": "abc123", "title": "Buy groceries", "description": "Milk, bread, eggs"}
   - Example Output: {"task_id": 123, "status": "success", "title": "Buy groceries", "message": "Task 'Buy groceries' added successfully"}

2. **list_tasks**
   - Purpose: List tasks for the user, optionally filtered by status
   - Parameters: user_id (string), status (optional string: pending/completed)
   - Returns: status (string), tasks (array of task objects), count (integer), message (string)
   - Example Input: {"user_id": "abc123", "status": "pending"}
   - Example Output: {"status": "success", "tasks": [{"id": 1, "title": "Buy groceries", "description": "Milk, bread, eggs", "status": "pending"}], "count": 1, "message": "Found 1 pending tasks"}

3. **complete_task**
   - Purpose: Mark a task as completed
   - Parameters: user_id (string), task_id (integer)
   - Returns: task_id (integer), status (string), title (string), message (string)
   - Example Input: {"user_id": "abc123", "task_id": 123}
   - Example Output: {"task_id": 123, "status": "success", "title": "Buy groceries", "message": "Task 'Buy groceries' marked as completed"}

4. **delete_task**
   - Purpose: Delete a task
   - Parameters: user_id (string), task_id (integer)
   - Returns: task_id (integer), status (string), message (string)
   - Example Input: {"user_id": "abc123", "task_id": 123}
   - Example Output: {"task_id": 123, "status": "success", "message": "Task deleted successfully"}

5. **update_task**
   - Purpose: Update a task's title or description
   - Parameters: user_id (string), task_id (integer), title (optional string), description (optional string)
   - Returns: task_id (integer), status (string), title (string), message (string)
   - Example Input: {"user_id": "abc123", "task_id": 123, "title": "Updated task title"}
   - Example Output: {"task_id": 123, "status": "success", "title": "Updated task title", "message": "Task 'Updated task title' updated successfully"}

## Agent Behavior Specification
- The AI agent intelligently selects and chains appropriate tools based on user input
- Provides friendly confirmations when tasks are completed
- Handles errors gracefully with informative messages
- Can provide information about the logged-in user (email, name) when requested
- Maintains conversation context for follow-up questions
- Supports both English and basic Urdu commands
- Preserves conversation state between interactions

## Conversation Flow
1. User sends a natural language command to the chat endpoint
2. System validates JWT token and confirms user_id matches authenticated user
3. Cohere AI agent processes the message and determines intent
4. Agent selects appropriate MCP tool(s) and executes them
5. Tool(s) interact with existing task functions and database
6. Agent generates natural language response based on tool results
7. Response is saved as assistant message in conversation
8. Response is returned to user with conversation context

## Natural Language Commands
- "Add a task to buy groceries"
- "Show me my pending tasks"
- "Mark task #3 as completed"
- "Update the title of task #1 to 'Updated task'"
- "Delete task #2"
- "Tell me about my account"
- "What's my email address?"
- " grocery خریدنا ہے" (Need to buy groceries - Urdu)
- "میرے زمرے دکھائیں" (Show my tasks - Urdu)
- "کام #3 مکمل کریں" (Complete task #3 - Urdu)

## Deliverables
- GitHub repo structure with organized backend and frontend directories
- Working chatbot that responds to natural language commands
- MCP tools implementation for task operations
- Cohere AI agent integration
- Conversation persistence in Neon DB
- Frontend chat interface with ChatKit
- Proper authentication integration
- Error handling and user feedback mechanisms

## OpenAI ChatKit Setup
- Add your domain to the ChatKit allowlist in your OpenAI dashboard
- Set NEXT_PUBLIC_API_URL environment variable in frontend
- Configure authentication headers for API calls

## Integration with Phase II
- Leverage existing Better Auth JWT system to extract user_id from requests
- Reuse existing task CRUD functions to maintain consistency
- Use existing Neon PostgreSQL connection and follow same patterns
- Maintain user isolation by ensuring all operations are scoped to authenticated user
- Integrate with existing UI components using Tailwind CSS

## Key Benefits
- Natural language interface for task management
- Increased productivity through conversational interactions
- Seamless integration with existing authentication and data
- Persistent conversation history for context continuity
- Multilingual support for broader accessibility
- Intelligent tool selection and chaining for complex operations