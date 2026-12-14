import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { TaskEntry } from '../task-entry/task-entry';
import { TaskService } from '../services/task';
import { Task, TaskDraft } from '../task-list/task.model';

@Component({
  selector: 'app-task-form-page',
  imports: [TaskEntry],
  templateUrl: './task-form-page.html',
})
export class TaskFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);

  editingTask: Task | null = null;
  notFound = false;
  submitting = false;

  constructor() {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');

      // Reset the page whenever the route parameter changes.
      this.editingTask = null;
      this.notFound = false;
      this.submitting = false;

      // No ID means this is the create-task route.
      if (idParam === null) {
        return;
      }

      // Validate the ID before looking up the task.
      if (!/^[1-9]\d*$/.test(idParam)) {
        this.notFound = true;
        return;
      }

      const id = Number(idParam);

      if (!Number.isSafeInteger(id)) {
        this.notFound = true;
        return;
      }

      this.editingTask = this.taskService.getTaskById(id) ?? null;
      this.notFound = this.editingTask === null;
    });
  }

  createTask(draft: TaskDraft): void {
    if (this.submitting) {
      return;
    }

    this.submitting = true;

    const task = this.taskService.addTask(draft);
    this.router.navigate(['/tasks', task.id]);
  }

  updateTask(draft: TaskDraft): void {
    if (this.submitting || !this.editingTask) {
      return;
    }

    this.submitting = true;

    const updated = this.taskService.updateTask(
      this.editingTask.id,
      draft
    );

    if (updated) {
      this.router.navigate(['/tasks', updated.id]);
    } else {
      this.submitting = false;
      this.notFound = true;
    }
  }

  cancelEdit(): void {
    if (this.editingTask) {
      this.router.navigate(['/tasks', this.editingTask.id]);
    } else {
      this.router.navigate(['/tasks']);
    }
  }
}