"""
MCP Tools for Todo Application
These tools allow the AI agent to interact with the task management system
"""

import json
from typing import Optional
from pydantic import BaseModel
from sqlmodel import Session, select
from models.task_model import Task
from db import engine


class AddTaskInput(BaseModel):
    user_id: str
    title: str
    description: Optional[str] = None


def add_task(input_data: AddTaskInput) -> dict:
    """
    Add a new task for the user
    """
    try:
        with Session(engine) as session:
            task = Task(
                title=input_data.title,
                description=input_data.description,
                user_id=input_data.user_id,
                completed=False
            )
            session.add(task)
            session.commit()
            session.refresh(task)

            return {
                "task_id": task.id,
                "status": "success",
                "title": task.title,
                "message": f"Task '{task.title}' added successfully"
            }
    except Exception as e:
        return {
            "task_id": None,
            "status": "error",
            "title": input_data.title,
            "message": f"Failed to add task: {str(e)}"
        }


class ListTasksInput(BaseModel):
    user_id: str
    status: Optional[str] = None


def list_tasks(input_data: ListTasksInput) -> dict:
    """
    List tasks for the user, optionally filtered by status
    """
    try:
        with Session(engine) as session:
            query = select(Task).where(Task.user_id == input_data.user_id)

            if input_data.status:
                # Convert status to completed boolean
                completed = input_data.status.lower() == "completed"
                query = query.where(Task.completed == completed)
            else:
                # If no status filter, get all tasks
                pass

            tasks = session.exec(query).all()

            task_list = []
            for task in tasks:
                # Convert completed boolean to status string
                status = "completed" if task.completed else "pending"
                task_list.append({
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "status": status
                })

            return {
                "status": "success",
                "tasks": task_list,
                "count": len(task_list),
                "message": f"Found {len(task_list)} tasks"
            }
    except Exception as e:
        return {
            "status": "error",
            "tasks": [],
            "count": 0,
            "message": f"Failed to list tasks: {str(e)}"
        }


class CompleteTaskInput(BaseModel):
    user_id: str
    task_id: int


def complete_task(input_data: CompleteTaskInput) -> dict:
    """
    Mark a task as completed
    """
    try:
        with Session(engine) as session:
            task = session.get(Task, input_data.task_id)

            if not task:
                return {
                    "task_id": input_data.task_id,
                    "status": "error",
                    "message": "Task not found"
                }

            if task.user_id != input_data.user_id:
                return {
                    "task_id": input_data.task_id,
                    "status": "error",
                    "message": "Unauthorized: Task does not belong to user"
                }

            task.completed = True
            session.add(task)
            session.commit()
            session.refresh(task)

            return {
                "task_id": task.id,
                "status": "success",
                "title": task.title,
                "message": f"Task '{task.title}' marked as completed"
            }
    except Exception as e:
        return {
            "task_id": input_data.task_id,
            "status": "error",
            "message": f"Failed to complete task: {str(e)}"
        }


class DeleteTaskInput(BaseModel):
    user_id: str
    task_id: int


def delete_task(input_data: DeleteTaskInput) -> dict:
    """
    Delete a task
    """
    try:
        with Session(engine) as session:
            task = session.get(Task, input_data.task_id)

            if not task:
                return {
                    "task_id": input_data.task_id,
                    "status": "error",
                    "message": "Task not found"
                }

            if task.user_id != input_data.user_id:
                return {
                    "task_id": input_data.task_id,
                    "status": "error",
                    "message": "Unauthorized: Task does not belong to user"
                }

            session.delete(task)
            session.commit()

            return {
                "task_id": input_data.task_id,
                "status": "success",
                "message": "Task deleted successfully"
            }
    except Exception as e:
        return {
            "task_id": input_data.task_id,
            "status": "error",
            "message": f"Failed to delete task: {str(e)}"
        }


class UpdateTaskInput(BaseModel):
    user_id: str
    task_id: int
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None


def update_task(input_data: UpdateTaskInput) -> dict:
    """
    Update a task's title or description
    """
    try:
        with Session(engine) as session:
            task = session.get(Task, input_data.task_id)

            if not task:
                return {
                    "task_id": input_data.task_id,
                    "status": "error",
                    "message": "Task not found"
                }

            if task.user_id != input_data.user_id:
                return {
                    "task_id": input_data.task_id,
                    "status": "error",
                    "message": "Unauthorized: Task does not belong to user"
                }

            # Update fields if provided
            if input_data.title is not None:
                task.title = input_data.title
            if input_data.description is not None:
                task.description = input_data.description
            if input_data.completed is not None:
                task.completed = input_data.completed

            session.add(task)
            session.commit()
            session.refresh(task)

            return {
                "task_id": task.id,
                "status": "success",
                "title": task.title,
                "message": f"Task '{task.title}' updated successfully"
            }
    except Exception as e:
        return {
            "task_id": input_data.task_id,
            "status": "error",
            "message": f"Failed to update task: {str(e)}"
        }