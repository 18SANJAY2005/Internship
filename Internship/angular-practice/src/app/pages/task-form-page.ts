
import { ChangeDetectorRef, Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map, of, switchMap } from 'rxjs';

import { TaskEntry } from '../task-entry/task-entry';
import { TaskService } from '../services/task';
import { Task, TaskDraft } from '../task-list/task.model';
import { CanComponentDeactivate } from '../guards/unsaved-change.guard';
import { Store } from '@ngrx/store';
import { addTask, loadTasks, updateTask } from '../store/task.actions';

@Component({
  selector: 'app-task-form-page',
  imports: [TaskEntry],
  templateUrl: './task-form-page.html',
})
export class TaskFormPage implements CanComponentDeactivate {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  @ViewChild(TaskEntry)
  private taskEntry?: TaskEntry;

  editingTask: Task | null = null;
  notFound = false;
  submitting = false;

  constructor() {
    this.store.dispatch(loadTasks());
    this.route.paramMap.pipe(
      switchMap(params => {
        const idParam = params.get('id');

        this.editingTask = null;
        this.notFound = false;
        this.submitting = false;

        if (idParam === null) {
          return of({ idParam, task: null });
        }

        if (!/^[1-9]\d*$/.test(idParam)) {
          return of({ idParam, task: null });
        }

        const id = Number(idParam);

        if (!Number.isSafeInteger(id)) {
          return of({ idParam, task: null });
        }

        return this.taskService.getTaskById(id).pipe(
          map(task => ({ idParam, task: task ?? null })),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(({ idParam, task }) => {
      this.editingTask = task;
      this.notFound = idParam !== null && task === null;
      this.changeDetectorRef.markForCheck();
    });
  }

  // Called by the CanDeactivate guard before leaving this page.
  canDeactivate(): boolean {
    // Allow navigation when a valid submission is already in progress.
    if (this.submitting) {
      return true;
    }

    // No changes means there is no need to ask for confirmation.
    if (!this.taskEntry?.hasUnsavedChanges()) {
      return true;
    }

    return window.confirm(
      'You have unsaved changes. Are you sure you want to leave this page?'
    );
  }

  createTask(draft: TaskDraft): void {
    if (this.submitting) {
      return;
    }

    this.submitting = true;

    const task = this.taskService.addTask(draft);
    this.store.dispatch(addTask({ draft, task }));
    this.router.navigate(['/tasks', task.id]);
  }

  updateTask(draft: TaskDraft): void {
    if (this.submitting || !this.editingTask) {
      return;
    }

    this.submitting = true;

    this.taskService.updateTask(this.editingTask.id, draft);
    this.store.dispatch(updateTask({
      id: this.editingTask.id,
      changes: draft,
    }));
    this.router.navigate(['/tasks', this.editingTask.id]);
  }

  cancelEdit(): void {
    if (this.editingTask) {
      this.router.navigate(['/tasks', this.editingTask.id]);
    } else {
      this.router.navigate(['/tasks']);
    }
  }
}
