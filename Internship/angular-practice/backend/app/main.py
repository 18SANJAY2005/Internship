from pathlib import Path
from threading import Lock
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


Status = Literal["Pending", "In Progress", "Completed"]
Priority = Literal["Low", "Medium", "High"]


class TaskDraft(BaseModel):
    title: str = Field(min_length=1)
    description: str = ""
    status: Status
    priority: Priority
    startDate: str | None = None
    dueDate: str | None = None
    tags: list[str] | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1)
    description: str | None = None
    status: Status | None = None
    priority: Priority | None = None
    startDate: str | None = None
    dueDate: str | None = None
    tags: list[str] | None = None


class Task(TaskDraft):
    id: int


DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "tasks.json"
DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
LOCK = Lock()

app = FastAPI(title="Task Tracker API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5000",
        "http://127.0.0.1:5000",
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def read_tasks() -> list[dict]:
    if not DATA_FILE.exists():
        return []
    import json

    with DATA_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def write_tasks(tasks: list[dict]) -> None:
    import json

    temporary = DATA_FILE.with_suffix(".tmp")
    with temporary.open("w", encoding="utf-8") as file:
        json.dump(tasks, file, indent=2)
        file.write("\n")
    temporary.replace(DATA_FILE)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/tasks", response_model=list[Task])
def get_tasks() -> list[dict]:
    with LOCK:
        return read_tasks()


@app.get("/api/tasks/{task_id}", response_model=Task)
def get_task(task_id: int) -> dict:
    with LOCK:
        task = next((item for item in read_tasks() if item["id"] == task_id), None)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@app.post("/api/tasks", response_model=Task, status_code=201)
def create_task(draft: TaskDraft) -> dict:
    with LOCK:
        tasks = read_tasks()
        next_id = max((item["id"] for item in tasks), default=0) + 1
        task = {"id": next_id, **draft.model_dump(exclude_none=True)}
        tasks.append(task)
        write_tasks(tasks)
    return task


@app.put("/api/tasks/{task_id}", response_model=Task)
def update_task(task_id: int, changes: TaskUpdate) -> dict:
    with LOCK:
        tasks = read_tasks()
        index = next(
            (position for position, item in enumerate(tasks) if item["id"] == task_id),
            None,
        )
        if index is None:
            raise HTTPException(status_code=404, detail="Task not found")

        task = tasks[index]
        task.update(changes.model_dump(exclude_unset=True, exclude_none=True))
        tasks[index] = task
        write_tasks(tasks)
    return task


@app.delete("/api/tasks/{task_id}", status_code=204)
def delete_task(task_id: int) -> None:
    with LOCK:
        tasks = read_tasks()
        remaining = [item for item in tasks if item["id"] != task_id]
        if len(remaining) == len(tasks):
            raise HTTPException(status_code=404, detail="Task not found")
        write_tasks(remaining)
