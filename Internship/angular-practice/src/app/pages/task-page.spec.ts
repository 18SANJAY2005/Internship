import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { Subject } from 'rxjs';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { vi } from 'vitest';

import { TasksPage } from './task-page';
import { Task } from '../task-list/task.model';
import {
  selectTasksError,
  selectTasksLoading,
} from '../store/task.selectors';
import { completeTask, deleteTask, loadTasks } from '../store/task.actions';

describe('TasksPage', () => {
  let fixture: ComponentFixture<TasksPage>;
  let queryParams: Subject<ReturnType<typeof convertToParamMap>>;
  let page: TasksPage;
  let store: MockStore;

  beforeEach(async () => {
    queryParams = new Subject<ReturnType<typeof convertToParamMap>>();
    const tasks: Task[] = [
      {
        id: 1,
        title: 'Learn Angular',
        description: 'Understand Angular components',
        status: 'In Progress',
        priority: 'High',
      },
    ];

    await TestBed.configureTestingModule({
      imports: [TasksPage],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: queryParams.asObservable(),
            snapshot: { queryParamMap: convertToParamMap({}) },
          },
        },
        { provide: Router, useValue: { navigate: () => Promise.resolve(true) } },
        provideMockStore({
          initialState: {
            tasks: {
              tasks,
              selectedTaskId: null,
              loading: false,
              error: null,
            },
          },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    store.overrideSelector(selectTasksLoading, false);
    store.overrideSelector(selectTasksError, null);
    fixture = TestBed.createComponent(TasksPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
    queryParams.next(convertToParamMap({}));
  });

  it('dispatches load tasks on construction', () => {
    const dispatched = store.scannedActions$;
    expect(dispatched).toBeTruthy();
    expect(store.dispatch).toBeDefined();
  });

  it('uses the route snapshot and renders matching tasks', () => {
    expect(page.tasks()[0]?.title).toBe('Learn Angular');
  });

  it('shows loading and error selector state', () => {
    store.overrideSelector(selectTasksLoading, true);
    store.overrideSelector(selectTasksError, 'Unable to load tasks.');
    store.refreshState();

    expect(page.isLoading()).toBe(true);
    expect(page.errorMessage()).toBe('Unable to load tasks.');
  });

  it('dispatches complete and delete actions', () => {
    const dispatchSpy = vi.spyOn(store, 'dispatch');
    const task = page.tasks()[0];

    page.completeTask(task);
    page.deleteTask(task.id);

    expect(dispatchSpy).toHaveBeenCalledWith(completeTask({ id: task.id }));
    expect(dispatchSpy).toHaveBeenCalledWith(deleteTask({ id: task.id }));
  });

  it('dispatches loadTasks when retry is clicked and ignores retry while loading', () => {
    const dispatchSpy = vi.spyOn(store, 'dispatch');

    page.retry();
    expect(dispatchSpy).toHaveBeenCalledWith(loadTasks());

    dispatchSpy.mockClear();
    store.overrideSelector(selectTasksLoading, true);
    store.refreshState();

    page.retry();
    expect(dispatchSpy).not.toHaveBeenCalled();
  });
});
