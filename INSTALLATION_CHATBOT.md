# Installation and Setup Instructions for AI Chatbot

## Prerequisites
- Python 3.9+
- Node.js 18+
- A Cohere API key (get one at https://cohere.com)

## Backend Setup

1. Install Python dependencies:
```bash
cd backend
pip install cohere-toolkit
```

2. Add the following to your backend requirements.txt:
```
cohere==5.5.3
pydantic==1.10.13
```

3. Set up environment variables in your .env file:
```
COHERE_API_KEY=your-cohere-api-key-here
```

4. Register the chat route in your main.py:
```python
from routes.chat import router as chat_router

app.include_router(chat_router)
```

5. Make sure your database models are registered:
```python
from models.conversation import Conversation, Message
```

## Frontend Setup

1. Install required frontend dependencies:
```bash
cd frontend
npm install react-markdown
```

2. Make sure your auth is properly configured in layout.tsx or page.tsx:
```jsx
import {AuthProvider} from 'better-auth/react';

// Wrap your app with the AuthProvider
<AuthProvider>{children}</AuthProvider>
```

3. Ensure the API URL is set in your environment:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000  # or your deployed backend URL
```

## Running the Application

1. Start the backend:
```bash
cd backend
uvicorn main:app --reload
```

2. Start the frontend:
```bash
cd frontend
npm run dev
```

3. Access the chat interface at:
```
http://localhost:3000/chat
```

## Usage Examples

Once the chatbot is running, you can use natural language commands such as:

- "Add a task to buy groceries"
- "Show me my pending tasks"
- "Mark task #3 as completed"
- "Update the title of task #1 to 'Updated task'"
- "Delete task #2"
- "Tell me about my account"

## Troubleshooting

1. If you get authentication errors, ensure your JWT token is properly set in the frontend
2. If the Cohere API isn't working, verify your COHERE_API_KEY is correctly set
3. If conversations aren't saving, check your database connection and model definitions
4. For frontend issues, check browser console for errors and ensure NEXT_PUBLIC_API_URL is set correctly