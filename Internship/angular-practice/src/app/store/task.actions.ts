import { createAction, props } from '@ngrx/store';

import { Task, TaskDraft } from '../task-list/task.model';

export const loadTasks = createAction('[Tasks] Load Tasks');
export const loadTasksSuccess = createAction(
  '[Tasks] Load Tasks Success',
  props<{ tasks: Task[] }>(),
);
export const loadTasksFailure = createAction(
  '[Tasks] Load Tasks Failure',
  props<{ error: string }>(),
);

export const selectTask = createAction(
  '[Tasks] Select Task',
  props<{ id: number | null }>(),
);
export const addTask = createAction(
  '[Tasks] Add',
  props<{ draft: TaskDraft; task?: Task }>(),
);
export const updateTask = createAction(
  '[Tasks] Update',
  props<{ id: number; changes: Partial<Omit<Task, 'id'>> }>(),
);
export const deleteTask = createAction(
  '[Tasks] Delete',
  props<{ id: number }>(),
);
export const completeTask = createAction(
  '[Tasks] Complete',
  props<{ id: number }>(),
);
