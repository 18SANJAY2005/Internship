import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject } from 'rxjs';
import { vi } from 'vitest';

import { TaskFormPage } from './task-form-page';
import { TaskService } from '../services/task';
import { addTask, updateTask } from '../store/task.actions';

describe('TaskFormPage', () => {
  let fixture: ComponentFixture<TaskFormPage>;
  let page: TaskFormPage;
  let store: MockStore;
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    const paramMap = new Subject<ReturnType<typeof convertToParamMap>>();
    paramMap.next(convertToParamMap({}));
    router = { navigate: vi.fn(() => Promise.resolve(true)) };

    await TestBed.configureTestingModule({
      imports: [TaskFormPage],
      providers: [
        TaskService,
        provideMockStore({
          initialState: {
            tasks: {
              tasks: [],
              selectedTaskId: null,
              loading: false,
              error: null,
            },
          },
        }),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap.asObservable(),
          },
        },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    const taskService = TestBed.inject(TaskService);
    taskService.addTask({
      title: 'Task 1',
      description: '',
      priority: 'Low',
      status: 'Pending',
    });
    taskService.addTask({
      title: 'Task 2',
      description: '',
      priority: 'Low',
      status: 'Pending',
    });
    taskService.addTask({
      title: 'Task 3',
      description: '',
      priority: 'Low',
      status: 'Pending',
    });
    fixture = TestBed.createComponent(TaskFormPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates once and navigates to the created task detail', () => {
    const dispatchSpy = vi.spyOn(store, 'dispatch');
    const draft = {
      title: 'Write tests',
      description: 'Cover form edge cases',
      priority: 'High' as const,
      status: 'Pending' as const,
    };

    page.createTask(draft);
    page.createTask(draft);

    expect(dispatchSpy).toHaveBeenCalledTimes(1);
    expect(dispatchSpy).toHaveBeenCalledWith(addTask({
      draft,
      task: expect.objectContaining({
        title: 'Write tests',
        status: 'Pending',
      }),
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/tasks', 4]);
  });

  it('exposes duplicate-submit prevention while an update is in progress', () => {
    page.editingTask = {
      id: 1,
      title: 'Learn Angular',
      description: 'Understand components',
      status: 'In Progress',
      priority: 'High',
    };
    const dispatchSpy = vi.spyOn(store, 'dispatch');
    const changes = {
      title: 'Learn Angular 21',
      description: 'Updated',
      priority: 'Medium' as const,
      status: 'In Progress' as const,
    };

    page.updateTask(changes);
    page.updateTask(changes);

    expect(dispatchSpy).toHaveBeenCalledTimes(1);
    expect(dispatchSpy).toHaveBeenCalledWith(updateTask({
      id: 1,
      changes,
    }));
  });
});
