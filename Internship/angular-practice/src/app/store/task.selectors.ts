import { createFeatureSelector, createSelector } from '@ngrx/store';

import { Task } from '../task-list/task.model';
import { TaskState } from './task.reducer';

export const selectTaskState = createFeatureSelector<TaskState>('tasks');

export const selectAllTasks = createSelector(
  selectTaskState,
  state => state.tasks,
);

export const selectSelectedTaskId = createSelector(
  selectTaskState,
  state => state.selectedTaskId,
);

export const selectSelectedTask = createSelector(
  selectAllTasks,
  selectSelectedTaskId,
  (tasks, selectedTaskId) =>
    tasks.find(task => task.id === selectedTaskId) ?? null,
);

export const selectTasksLoading = createSelector(
  selectTaskState,
  state => state.loading,
);

export const selectTasksError = createSelector(
  selectTaskState,
  state => state.error,
);

export const selectTaskCounts = createSelector(
  selectAllTasks,
  tasks => ({
    all: tasks.length,
    pending: tasks.filter(task => task.status === 'Pending').length,
    inProgress: tasks.filter(task => task.status === 'In Progress').length,
    completed: tasks.filter(task => task.status === 'Completed').length,
  }),
);

export const selectFilteredTasks = (
  status: Task['status'] | 'All',
  priority: Task['priority'] | 'All',
  searchTerm: string,
) => createSelector(selectAllTasks, tasks => {
  const search = searchTerm.trim().toLocaleLowerCase();
  return tasks.filter(task =>
    (status === 'All' || task.status === status) &&
    (priority === 'All' || task.priority === priority) &&
    (!search ||
      task.title.toLocaleLowerCase().includes(search) ||
      task.description.toLocaleLowerCase().includes(search)),
  );
});
