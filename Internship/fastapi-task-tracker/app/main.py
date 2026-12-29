
from fastapi import FastAPI, HTTPException

app = FastAPI(
    title="Task Tracker API",
    description="A REST API for managing tasks",
    version="1.0.0"
)

# Temporary in-memory task storage
tasks = [
    {
        "id": 101,
        "title": "Review shipment dashboard",
        "description": "Check dashboard functionality",
        "priority": "High",
        "status": "Pending",
        "due_date": "2026-12-30"
    },
    {
        "id": 102,
        "title": "Prepare test scenarios",
        "description": "Prepare API testing scenarios",
        "priority": "Medium",
        "status": "In Progress",
        "due_date": "2026-12-31"
    }
]


# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to Task Tracker API"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

# GET all tasks
@app.get(
    "/tasks",
    summary="Get all tasks",
    description="Retrieve the complete list of tasks."
)
def get_tasks():
    return {
        "total": len(tasks),
        "tasks": tasks
    }


# GET a task by ID
@app.get(
    "/tasks/{task_id}",
    summary="Get task by ID",
    description="Retrieve a specific task using its unique ID."
)
def get_task(task_id: int):
    for task in tasks:
        if task["id"] == task_id:
            return task

    raise HTTPException(
        status_code=404,
        detail="Task not found"
    )