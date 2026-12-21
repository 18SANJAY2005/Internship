
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';

import { Task } from '../task-list/task.model';
import { TaskDetail } from '../task-detail/task-detail';
import { loadTasks, selectTask } from '../store/task.actions';
import { selectSelectedTask } from '../store/task.selectors';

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

  constructor() {
    this.route.data.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(data => {
      this.task = data['task'] ?? null;
      this.invalidId = this.task === null;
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
      }
    });
  }

  changeTask(): void {
    // Existing lifecycle-hook demonstration.
    // Keep your existing implementation if you still need
    // to change the selected task without recreating the child.
  }

  editTask(): void {
    if (this.task) {
      this.router.navigate(['/tasks', this.task.id, 'edit']);
    }
  }
}
