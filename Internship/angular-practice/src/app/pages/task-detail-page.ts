
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';

import { Task } from '../task-list/task.model';
import { TaskDetail } from '../task-detail/task-detail';
import { loadTasks, selectTask } from '../store/task.actions';
import { selectAllTasks, selectSelectedTask } from '../store/task.selectors';

@Component({
  selector: 'app-task-detail-page',
  imports: [RouterLink, TaskDetail],
  templateUrl: './task-detail-page.html',
})
export class TaskDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);

  task: Task | null = null;
  invalidId = false;
  private allTasks: Task[] = [];

  constructor() {
    this.route.data.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(data => {
      const rawId = this.route.snapshot.paramMap.get('id');
      this.invalidId = rawId !== null && !/^[1-9]\d*$/.test(rawId);
      this.task = data['task'] ?? null;
    });

    this.store.select(selectAllTasks).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(tasks => {
      this.allTasks = tasks;
    });

    this.store.dispatch(loadTasks());
    this.route.paramMap.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(params => {
      const id = Number(params.get('id'));
      this.store.dispatch(selectTask({
        id: Number.isSafeInteger(id) && id > 0 ? id : null,
      }));
    });

    this.store.select(selectSelectedTask).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(task => {
      if (task) {
        this.task = task;
        this.invalidId = false;
      } else {
        this.task = null;
      }
    });
  }

  changeTask(): void {
    if (!this.task || this.allTasks.length === 0) {
      return;
    }

    const currentIndex = this.allTasks.findIndex(task => task.id === this.task?.id);
    const nextIndex = currentIndex >= 0
      ? (currentIndex + 1) % this.allTasks.length
      : 0;
    const nextTask = this.allTasks[nextIndex];
    this.router.navigate(['/tasks', nextTask.id]);
  }

  editTask(): void {
    if (this.task) {
      this.router.navigate(['/tasks', this.task.id, 'edit']);
    }
  }
}
