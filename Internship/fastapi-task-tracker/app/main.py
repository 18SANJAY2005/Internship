
from datetime import date
from enum import Enum

from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field, field_validator


# ==========================================
# INITIALIZE FASTAPI
# ==========================================

app = FastAPI(
    title="Task Tracker API",
    description="A REST API for managing tasks using FastAPI and Pydantic.",
    version="1.0.0"
)


# ==========================================
# ENUM MODELS
# ==========================================

class TaskPriority(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"


class TaskStatus(str, Enum):
    PENDING = "Pending"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"


# ==========================================
# REQUEST MODELS
# ==========================================

class TaskCreate(BaseModel):

    title: str = Field(
        min_length=3,
        max_length=100,
        description="Task title (3-100 characters)"
    )

    description: str = Field(
        max_length=500,
        description="Task description"
    )

    priority: TaskPriority
    status: TaskStatus

    due_date: date | None = None

    @field_validator("title", mode="before")
    @classmethod
    def clean_title(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value


class TaskUpdate(BaseModel):

    title: str | None = Field(
        default=None,
        min_length=3,
        max_length=100
    )

    description: str | None = Field(
        default=None,
        max_length=500
    )

    priority: TaskPriority | None = None
    status: TaskStatus | None = None
    due_date: date | None = None


# ==========================================
# RESPONSE MODEL
# ==========================================

class TaskResponse(BaseModel):

    id: int
    title: str
    description: str
    priority: TaskPriority
    status: TaskStatus
    due_date: date | None = None


# ==========================================
# INITIAL TASK DATA
# ==========================================

tasks: list[TaskResponse] = [
    TaskResponse(
        id=101,
        title="Review shipment dashboard",
        description="Check dashboard functionality",
        priority=TaskPriority.HIGH,
        status=TaskStatus.PENDING,
        due_date=date(2026, 12, 30)
    ),
    TaskResponse(
        id=102,
        title="Prepare test scenarios",
        description="Prepare API testing scenarios",
        priority=TaskPriority.MEDIUM,
        status=TaskStatus.IN_PROGRESS,
        due_date=date(2026, 12, 31)
    )
]

next_task_id = 103


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/", summary="Welcome endpoint")
def home():

    return {
        "message": "Welcome to Task Tracker API",
        "docs": "/docs"
    }


# ==========================================
# POST - CREATE TASK
# ==========================================

@app.post(
    "/tasks",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task",
    description="Creates a task and generates its unique ID."
)
def create_task(task: TaskCreate):

    global next_task_id

    new_task = TaskResponse(
        id=next_task_id,
        **task.model_dump()
    )

    tasks.append(new_task)

    next_task_id += 1

    return new_task


# ==========================================
# GET - RETRIEVE ALL TASKS
# ==========================================

@app.get(
    "/tasks",
    response_model=list[TaskResponse],
    status_code=status.HTTP_200_OK,
    summary="Get all tasks",
    description="Returns all tasks stored in the application."
)
def get_tasks():

    return tasks


# ==========================================
# GET - RETRIEVE TASK BY ID
# ==========================================

@app.get(
    "/tasks/{task_id}",
    response_model=TaskResponse,
    status_code=status.HTTP_200_OK,
    summary="Get task by ID",
    description="Returns a specific task using its unique ID."
)
def get_task(task_id: int):

    for task in tasks:

        if task.id == task_id:
            return task

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Task with ID {task_id} not found"
    )

@app.put("/tasks/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, updated_task: TaskCreate):

    for index, task in enumerate(tasks):

        if task.id == task_id:
            tasks[index] = TaskResponse(
                id=task_id,
                **updated_task.model_dump()
            )
            return tasks[index]

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Task with ID {task_id} not found"
    )
