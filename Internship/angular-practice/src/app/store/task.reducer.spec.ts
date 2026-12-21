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
import { initialTaskState, taskReducer } from './task.reducer';

const task: Task = {
  id: 1,
  title: 'Learn Angular',
  description: 'Understand components',
  status: 'In Progress',
  priority: 'High',
};

describe('taskReducer', () => {
  it('tracks loading, success and failure states', () => {
    const loading = taskReducer(initialTaskState, loadTasks());
    expect(loading.loading).toBe(true);
    expect(loading.error).toBeNull();

    const loaded = taskReducer(loading, loadTasksSuccess({ tasks: [task] }));
    expect(loaded.tasks).toEqual([task]);
    expect(loaded.loading).toBe(false);

    const failed = taskReducer(loaded, loadTasksFailure({ error: 'Failed' }));
    expect(failed.error).toBe('Failed');
    expect(failed.loading).toBe(false);
  });

  it('adds and updates tasks without mutating existing state', () => {
    const draft = {
      title: 'Write tests',
      description: 'Cover reducer',
      priority: 'Medium' as const,
      status: 'Pending' as const,
    };
    const added = taskReducer(initialTaskState, addTask({ draft }));

    expect(added.tasks).toHaveLength(1);
    expect(added.tasks[0]).toMatchObject({
      id: 1,
      title: 'Write tests',
      status: 'Pending',
    });
    expect(initialTaskState.tasks).toEqual([]);

    const updated = taskReducer(added, updateTask({
      id: 1,
      changes: { title: 'Updated test', priority: 'High' },
    }));
    expect(updated.tasks[0].title).toBe('Updated test');
    expect(updated.tasks[0].priority).toBe('High');
  });

  it('selects, completes and deletes tasks immutably', () => {
    const loaded = { ...initialTaskState, tasks: [task] };
    const selected = taskReducer(loaded, selectTask({ id: 1 }));
    expect(selected.selectedTaskId).toBe(1);

    const completed = taskReducer(selected, completeTask({ id: 1 }));
    expect(completed.tasks[0].status).toBe('Completed');
    expect(loaded.tasks[0].status).toBe('In Progress');

    const deleted = taskReducer(completed, deleteTask({ id: 1 }));
    expect(deleted.tasks).toEqual([]);
    expect(deleted.selectedTaskId).toBeNull();
  });
});
