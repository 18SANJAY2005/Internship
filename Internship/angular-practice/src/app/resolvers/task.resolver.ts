
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { map } from 'rxjs';

import { TaskService } from '../services/task';
import { Task } from '../task-list/task.model';

export const taskResolver: ResolveFn<Task | null> = (route) => {
  const taskService = inject(TaskService);

  const rawId = route.paramMap.get('id');

  // Validate the task ID.
  if (!rawId || !/^[1-9]\d*$/.test(rawId)) {
    return null;
  }

  const id = Number(rawId);

  if (!Number.isSafeInteger(id)) {
    return null;
  }

  // Retrieve the task before activating the page.
  return taskService.getTaskById(id).pipe(
    map(task => task ?? null),
  );
};
