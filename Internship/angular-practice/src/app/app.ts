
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

  // Inject TaskService
  private taskService = inject(TaskService);

  // Retrieve tasks from the service
  tasks: Task[] = this.taskService.getTasks();

  selectedTask: Task | null = null;

  // Select a task
  selectTask(task: Task): void {
    this.selectedTask =
      this.taskService.getTaskById(task.id) ?? null;
  }

  // Complete a task
  completeTask(task: Task): void {
    const taskToComplete =
      this.taskService.getTaskById(task.id);

    if (!taskToComplete || taskToComplete.status === 'Completed') {
      return;
    }

    const completedTask: Task = {
      ...taskToComplete,
      status: 'Completed',
    };

    this.taskService.updateTask(completedTask);

    this.tasks = this.taskService.getTasks();

    if (this.selectedTask?.id === completedTask.id) {
      this.selectedTask = completedTask;
    }
  }

  // Create a task
  createTask(draft: TaskDraft): void {
    const task = this.taskService.addTask(draft);

    this.tasks = this.taskService.getTasks();

    this.selectedTask = task;
  }

}
