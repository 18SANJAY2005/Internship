import { createReducer, on } from '@ngrx/store';

import { Task } from '../task-list/task.model';
import {
  addTask,
  completeTask,
  deleteTask,
  loadTasks,
  loadTasksFailure,
  loadTasksSuccess,
  selectTask,
  updateTask,
} from './task.actions';

export interface TaskState {
  tasks: Task[];
  selectedTaskId: number | null;
  loading: boolean;
  error: string | null;
}

export const initialTaskState: TaskState = {
  tasks: [],
  selectedTaskId: null,
  loading: false,
  error: null,
};

export const taskReducer = createReducer(
  initialTaskState,
  on(loadTasks, state => ({ ...state, loading: true, error: null })),
  on(loadTasksSuccess, (state, { tasks }) => ({
    ...state,
    tasks,
    loading: false,
    error: null,
  })),
  on(loadTasksFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(selectTask, (state, { id }) => ({
    ...state,
    selectedTaskId: id,
  })),
  on(addTask, (state, { draft, task }) => {
    const nextId = Math.max(0, ...state.tasks.map(item => item.id)) + 1;
    const addedTask: Task = task ?? {
      id: nextId,
      ...draft,
    };
    return { ...state, tasks: [...state.tasks, addedTask] };
  }),
  on(updateTask, (state, { id, changes }) => ({
    ...state,
    tasks: state.tasks.map(task =>
      task.id === id ? { ...task, ...changes, id } : task,
    ),
  })),
  on(deleteTask, (state, { id }) => ({
    ...state,
    tasks: state.tasks.filter(task => task.id !== id),
    selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
  })),
  on(completeTask, (state, { id }) => ({
    ...state,
    tasks: state.tasks.map(task =>
      task.id === id && task.status !== 'Completed'
        ? { ...task, status: 'Completed' }
        : task,
    ),
  })),
);
