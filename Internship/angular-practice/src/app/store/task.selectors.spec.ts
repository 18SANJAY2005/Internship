import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import { Task } from '../task-list/task.model';
import {
  selectAllTasks,
  selectFilteredTasks,
  selectSelectedTask,
  selectTaskCounts,
} from './task.selectors';

const tasks: Task[] = [
  {
    id: 1,
    title: 'Learn Angular',
    description: 'Components',
    status: 'In Progress',
    priority: 'High',
  },
  {
    id: 2,
    title: 'Write tests',
    description: 'Vitest',
    status: 'Pending',
    priority: 'Medium',
  },
  {
    id: 3,
    title: 'Finish app',
    description: 'Responsive UI',
    status: 'Completed',
    priority: 'Low',
  },
];

describe('taskSelectors', () => {
  let store: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore({
        initialState: {
          tasks: {
            tasks,
            selectedTaskId: 2,
            loading: false,
            error: null,
          },
        },
      })],
    });
    store = TestBed.inject(MockStore);
  });

  it('selects all tasks and the selected task', async () => {
    expect(await firstValueFrom(store.select(selectAllTasks))).toEqual(tasks);
    const selected = await firstValueFrom(store.select(selectSelectedTask));
    expect(selected?.title).toBe('Write tests');
  });

  it('calculates task counts', async () => {
    expect(await firstValueFrom(store.select(selectTaskCounts))).toEqual({
      all: 3,
      pending: 1,
      inProgress: 1,
      completed: 1,
    });
  });

  it('filters by status, priority and search text', async () => {
    const pendingMedium = selectFilteredTasks('Pending', 'Medium', '');
    expect(await firstValueFrom(store.select(pendingMedium))).toEqual([tasks[1]]);

    const search = selectFilteredTasks('All', 'All', 'responsive');
    expect(await firstValueFrom(store.select(search))).toEqual([tasks[2]]);

    const noMatch = selectFilteredTasks('Completed', 'High', '');
    expect(await firstValueFrom(store.select(noMatch))).toEqual([]);
  });
});
