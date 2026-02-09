"""
Cohere-based AI Agent for Todo Application
Handles natural language processing and tool selection for task management
"""

import os
import cohere
from typing import Dict, Any, List
from mcp.tools import (
    add_task, list_tasks, complete_task, delete_task, update_task,
    AddTaskInput, ListTasksInput, CompleteTaskInput, DeleteTaskInput, UpdateTaskInput
)


class TodoAgent:
    def __init__(self):
        api_key = os.getenv("COHERE_API_KEY")
        if not api_key:
            raise ValueError("COHERE_API_KEY environment variable is not set")

        try:
            self.co = cohere.Client(api_key)
        except Exception as e:
            raise ValueError(f"Failed to initialize Cohere client: {str(e)}")

        self.tools = {
            "add_task": {
                "function": add_task,
                "input_type": AddTaskInput
            },
            "list_tasks": {
                "function": list_tasks,
                "input_type": ListTasksInput
            },
            "complete_task": {
                "function": complete_task,
                "input_type": CompleteTaskInput
            },
            "delete_task": {
                "function": delete_task,
                "input_type": DeleteTaskInput
            },
            "update_task": {
                "function": update_task,
                "input_type": UpdateTaskInput
            }
        }

    def process_message(self, user_message: str, user_id: str) -> str:
        """
        Process a user message and return an appropriate response
        """
        print(f"[DEBUG] Processing user message: {user_message}")

        max_iterations = 5  # Prevent infinite loops
        iteration = 0

        # Initial response to determine if tools need to be called
        response = self.co.chat(
            message=user_message,
            preamble=self._get_preamble(),
            tools=self._get_tools_definition(),
            model="command-r-plus"
        )

        while iteration < max_iterations:
            if response.tool_calls:
                print(f"[DEBUG] Tool calls detected: {[call.name for call in response.tool_calls]}")

                # Execute the tool calls
                tool_results = []
                for tool_call in response.tool_calls:
                    tool_name = tool_call.name
                    tool_parameters = tool_call.parameters

                    print(f"[DEBUG] Executing tool: {tool_name} with params: {tool_parameters}")

                    # Add user_id to parameters if not present
                    if "user_id" not in tool_parameters:
                        tool_parameters["user_id"] = user_id

                    # Execute the tool
                    tool_func = self.tools[tool_name]["function"]
                    input_type = self.tools[tool_name]["input_type"]

                    try:
                        # Validate and create input object
                        tool_input = input_type(**tool_parameters)
                        result = tool_func(tool_input)

                        print(f"[DEBUG] Tool result: {result}")
                        tool_results.append(result)
                    except Exception as e:
                        error_result = {
                            "status": "error",
                            "message": f"Error executing {tool_name}: {str(e)}"
                        }
                        print(f"[DEBUG] Tool execution error: {error_result}")
                        tool_results.append(error_result)

                # Feed the tool results back to the model for next iteration
                # This allows for multiple tool calls in sequence
                tool_results_str = str(tool_results)
                response = self.co.chat(
                    message=f"Previous tool results: {tool_results_str}. Original request: {user_message}. "
                            f"If the task is complete, provide a friendly response to the user. "
                            f"If more tools need to be called, call them. Remember: You MUST call a tool for task actions. Do NOT reply in text only.",
                    preamble=self._get_preamble(),
                    tools=self._get_tools_definition(),
                    model="command-r-plus"
                )

                iteration += 1
            else:
                # No more tool calls, return the final response
                print(f"[DEBUG] No more tool calls, returning response: {response.text}")
                return response.text

        # If we've reached max iterations, return the current response
        print(f"[DEBUG] Reached max iterations, returning response: {response.text}")
        return response.text

    def _get_preamble(self) -> str:
        """
        Get the preamble for the AI agent
        """
        return """
        You are a helpful AI assistant for a Todo application. Your role is to help users manage their tasks using natural language.

        INSTRUCTIONS:
        - You MUST call a tool for task actions. Do NOT reply in text only.
        - When a user asks to add, list, complete, delete, or update tasks, you MUST use the appropriate tool.
        - ALWAYS include user_id in tool arguments.
        - After tool call, use result to give friendly reply to the user.

        EXAMPLES:
        - User: "add task buy milk" → You: Call add_task(title="buy milk", user_id="...")
        - User: "show my tasks" → You: Call list_tasks(user_id="...")
        - User: "complete task 3" → You: Call complete_task(task_id=3, user_id="...")

        You have access to the following tools:
        1. add_task: Add a new task with a title and optional description
        2. list_tasks: List all tasks or filter by status (pending, completed)
        3. complete_task: Mark a task as completed
        4. delete_task: Delete a task
        5. update_task: Update a task's title or description

        When a user asks to perform any of these actions, use the appropriate tool.
        Always be friendly and confirm actions with the user.
        """

    def _get_tools_definition(self) -> List[Dict[str, Any]]:
        """
        Define the tools available to the AI agent
        """
        return [
            {
                "name": "add_task",
                "description": "Add a new task for the user",
                "parameter_definitions": {
                    "user_id": {
                        "description": "The user's unique identifier",
                        "type": "str",
                        "required": True
                    },
                    "title": {
                        "description": "The title of the task to add",
                        "type": "str",
                        "required": True
                    },
                    "description": {
                        "description": "An optional description for the task",
                        "type": "str",
                        "required": False
                    }
                }
            },
            {
                "name": "list_tasks",
                "description": "List tasks for the user, optionally filtered by status",
                "parameter_definitions": {
                    "user_id": {
                        "description": "The user's unique identifier",
                        "type": "str",
                        "required": True
                    },
                    "status": {
                        "description": "Filter tasks by status (pending, completed)",
                        "type": "str",
                        "required": False
                    }
                }
            },
            {
                "name": "complete_task",
                "description": "Mark a task as completed",
                "parameter_definitions": {
                    "user_id": {
                        "description": "The user's unique identifier",
                        "type": "str",
                        "required": True
                    },
                    "task_id": {
                        "description": "The ID of the task to complete",
                        "type": "int",
                        "required": True
                    }
                }
            },
            {
                "name": "delete_task",
                "description": "Delete a task",
                "parameter_definitions": {
                    "user_id": {
                        "description": "The user's unique identifier",
                        "type": "str",
                        "required": True
                    },
                    "task_id": {
                        "description": "The ID of the task to delete",
                        "type": "int",
                        "required": True
                    }
                }
            },
            {
                "name": "update_task",
                "description": "Update a task's title or description",
                "parameter_definitions": {
                    "user_id": {
                        "description": "The user's unique identifier",
                        "type": "str",
                        "required": True
                    },
                    "task_id": {
                        "description": "The ID of the task to update",
                        "type": "int",
                        "required": True
                    },
                    "title": {
                        "description": "New title for the task (optional)",
                        "type": "str",
                        "required": False
                    },
                    "description": {
                        "description": "New description for the task (optional)",
                        "type": "str",
                        "required": False
                    }
                }
            }
        ]