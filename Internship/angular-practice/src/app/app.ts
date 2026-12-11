
import { Component, inject } from '@angular/core';

import { TaskDetail } from './task-detail/task-detail';
import { TaskEntry } from './task-entry/task-entry';
import { TaskList } from './task-list/task-list';

import { Task, TaskDraft } from './task-list/task.model';
import { TaskService } from './services/task';

@Component({
  selector: 'app-root',
  imports: [TaskDetail, TaskEntry, TaskList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {

  // Inject TaskService.
  private taskService = inject(TaskService);

  // Retrieve tasks from the service.
  tasks: Task[] = this.taskService.getTasks();

  // Currently selected task for viewing.
  selectedTask: Task | null = null;

  // Currently selected task for editing.
  editingTask: Task | null = null;

  // Select a task.
  selectTask(task: Task): void {
    this.selectedTask =
      this.taskService.getTaskById(task.id) ?? null;
  }

  // Receive an edit request from Task List.
  editTask(task: Task): void {
    this.editingTask =
      this.taskService.getTaskById(task.id) ?? null;
  }

  // Complete a task.
  completeTask(task: Task): void {
    const completedTask = this.taskService.completeTask(task.id);

    if (!completedTask) {
      return;
    }

    this.tasks = this.taskService.getTasks();

    if (this.selectedTask?.id === completedTask.id) {
      this.selectedTask = completedTask;
    }
  }

  // Create a task.
  createTask(draft: TaskDraft): void {
    const task = this.taskService.addTask(draft);

    this.tasks = this.taskService.getTasks();
    this.selectedTask = task;
  }

  // Update the task currently selected for editing.
  updateTask(changes: TaskDraft): void {
    if (!this.editingTask) {
      return;
    }

    const updatedTask = this.taskService.updateTask(
      this.editingTask.id,
      changes
    );

    if (!updatedTask) {
      return;
    }

    this.tasks = this.taskService.getTasks();
    this.editingTask = null;

    if (this.selectedTask?.id === updatedTask.id) {
      this.selectedTask = updatedTask;
    }
  }

  cancelEdit(): void {
    this.editingTask = null;
  }

  // Delete a task.
  onTaskDeleted(id: number): void {
    const confirmed = confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) {
      return;
    }

    this.taskService.deleteTask(id);

    if (this.selectedTask?.id === id) {
      this.selectedTask = null;
    }

    if (this.editingTask?.id === id) {
      this.editingTask = null;
    }

    this.tasks = this.taskService.getTasks();
  }
}
