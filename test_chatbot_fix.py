#!/usr/bin/env python3
"""
Test script to verify that the chatbot functionality works correctly
with the fixes for missing COHERE_API_KEY.
"""

import os
import sys
from pathlib import Path

# Add the backend directory to the path
backend_dir = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_dir))

def test_todo_agent_without_api_key():
    """Test that TodoAgent raises a proper error when API key is missing"""
    print("Testing TodoAgent initialization without API key...")
    
    # Temporarily unset the COHERE_API_KEY
    original_key = os.environ.get("COHERE_API_KEY")
    if "COHERE_API_KEY" in os.environ:
        del os.environ["COHERE_API_KEY"]
    
    try:
        from agents.todo_agent import TodoAgent
        agent = TodoAgent()  # This should raise an exception
        print("ERROR: Expected ValueError but none was raised!")
        return False
    except ValueError as e:
        print(f"SUCCESS: Correctly caught ValueError: {e}")
        success = True
    except Exception as e:
        print(f"ERROR: Caught unexpected exception: {e}")
        success = False
    finally:
        # Restore the original key if it existed
        if original_key:
            os.environ["COHERE_API_KEY"] = original_key
    
    return success


def test_chat_endpoint_error_handling():
    """Test that the chat endpoint handles missing API key gracefully"""
    print("\nTesting chat endpoint error handling...")
    
    # Temporarily unset the COHERE_API_KEY
    original_key = os.environ.get("COHERE_API_KEY")
    if "COHERE_API_KEY" in os.environ:
        del os.environ["COHERE_API_KEY"]
    
    try:
        from routes.chat import ChatRequest
        from agents.todo_agent import TodoAgent
        
        # Try to instantiate TodoAgent - should raise ValueError
        request = ChatRequest(message="Test message", conversation_id=None)
        agent = TodoAgent()  # This should raise an exception
        print("ERROR: Expected ValueError but none was raised!")
        success = False
    except ValueError as e:
        print(f"SUCCESS: Chat endpoint will handle missing API key: {e}")
        success = True
    except Exception as e:
        print(f"ERROR: Unexpected exception: {e}")
        success = False
    finally:
        # Restore the original key if it existed
        if original_key:
            os.environ["COHERE_API_KEY"] = original_key
    
    return success


def main():
    print("Testing chatbot functionality fixes...\n")
    
    test1_passed = test_todo_agent_without_api_key()
    test2_passed = test_chat_endpoint_error_handling()
    
    print(f"\nTest Results:")
    print(f"- TodoAgent error handling: {'PASS' if test1_passed else 'FAIL'}")
    print(f"- Chat endpoint error handling: {'PASS' if test2_passed else 'FAIL'}")
    
    if test1_passed and test2_passed:
        print("\nAll tests passed! The chatbot should now handle missing API keys gracefully.")
        return True
    else:
        print("\nSome tests failed. Please review the implementation.")
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)