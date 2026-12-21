import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';

import { TaskService } from '../services/task';
import {
  loadTasks,
  loadTasksFailure,
  loadTasksSuccess,
} from './task.actions';

@Injectable()
export class TaskEffects {
  private readonly actions$ = inject(Actions);
  private readonly taskService = inject(TaskService);

  readonly loadTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTasks),
      switchMap(() =>
        this.taskService.getTasks().pipe(
          map(tasks => loadTasksSuccess({ tasks })),
          catchError(() =>
            of(loadTasksFailure({
              error: 'Unable to load tasks. Please try again.',
            })),
          ),
        ),
      ),
    ),
  );
}
