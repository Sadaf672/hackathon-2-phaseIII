import os
import sys
import asyncio
from pathlib import Path

# Add the backend directory to the path
backend_dir = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_dir))

# Add the backend directory to the Python path for relative imports
sys.path.insert(0, str(backend_dir))

from backend.agents.todo_agent import TodoAgent

def test_natural_language_commands():
    """
    Test natural language commands for the AI chatbot
    """
    print("Testing natural language commands for the AI chatbot...")
    
    # Initialize the agent
    agent = TodoAgent()
    
    # Mock user ID for testing
    user_id = "test-user-123"
    
    # Test cases for different commands
    test_cases = [
        "Add a task to buy groceries",
        "Show me my pending tasks",
        "Mark task #1 as completed",
        "Update the title of task #1 to 'Updated task'",
        "Delete task #2",
        "Tell me about my account"
    ]
    
    for i, command in enumerate(test_cases, 1):
        print(f"\nTest {i}: {command}")
        try:
            response = agent.process_message(command, user_id)
            print(f"Response: {response}")
        except Exception as e:
            print(f"Error processing command: {e}")
    
    print("\nNatural language command testing completed!")

if __name__ == "__main__":
    test_natural_language_commands()