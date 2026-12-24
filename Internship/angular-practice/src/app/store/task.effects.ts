import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, finalize, map, of, switchMap } from 'rxjs';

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
        this.taskService.loadTasks().pipe(
          map(tasks => loadTasksSuccess({ tasks })),

          catchError((error: unknown) =>
            of(
              loadTasksFailure({
                error: this.getErrorMessage(error),
              }),
            ),
          ),

          finalize(() => {
            console.log('Task HTTP request finished');
          }),
        ),
      ),
    ),
  );

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Unable to connect. Check your connection and try again.';
      }

      if (error.status === 404) {
        return 'Task data file not found.';
      }

      if (error.status >= 200 && error.status < 300) {
        return 'Task data could not be read.';
      }

      if (error.status >= 500) {
        return 'Server error. Please try again later.';
      }
    }

    return 'Unable to load tasks. Please try again.';
  }
}