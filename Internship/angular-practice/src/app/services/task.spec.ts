import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { TaskService } from './task';

describe('Task', () => {
  let service: TaskService;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskService);
    httpTesting = TestBed.inject(HttpTestingController);

    const loaded = firstValueFrom(service.loadTasks());
    httpTesting.expectOne('/assets/tasks.json').flush([
      {
        id: 1,
        title: 'Learn Angular',
        description: 'Understand Angular components',
        status: 'In Progress',
        priority: 'High',
      },
      {
        id: 2,
        title: 'Practice RxJS',
        description: 'Learn RxJS interfaces',
        status: 'Completed',
        priority: 'Medium',
      },
      {
        id: 3,
        title: 'Write component tests',
        description: 'Test components',
        status: 'Pending',
        priority: 'High',
      },
      {
        id: 4,
        title: 'Update README',
        description: 'Document the application',
        status: 'Pending',
        priority: 'Low',
      },
    ]);
    await loaded;
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('adds tasks with unique IDs and pending status', () => {
    const task = service.addTask({
      title: 'Write tests',
      description: 'Cover TaskService',
      priority: 'High',
      status: 'Pending',
    });

    expect(task).toEqual({
      id: 5,
      title: 'Write tests',
      description: 'Cover TaskService',
      priority: 'High',
      status: 'Pending',
    });
  });

  it('updates and completes tasks by ID', () => {
    expect(service.updateTask(1, { title: 'Updated task' })?.title).toBe('Updated task');
    expect(service.completeTask(1)?.status).toBe('Completed');
    expect(service.completeTask(1)).toBeNull();
    expect(service.updateTask(999, { title: 'Missing' })).toBeNull();
  });

  it('deletes tasks and looks up tasks safely', async () => {
    const task = await firstValueFrom(service.getTaskById(1));
    expect(task?.title).toBe('Learn Angular');

    if (task) {
      task.title = 'Mutated outside service';
    }

    expect((await firstValueFrom(service.getTaskById(1)))?.title).toBe('Learn Angular');

    service.deleteTask(1);
    expect(await firstValueFrom(service.getTaskById(1))).toBeUndefined();
  });

  it('gets HTTP tasks and returns defensive copies', async () => {
    const loaded = firstValueFrom(service.getTasks());
    const request = httpTesting.expectOne('/assets/tasks.json');
    expect(request.request.method).toBe('GET');

    request.flush([
      {
        id: 1,
        title: 'Learn Angular',
        description: 'Understand Angular components',
        status: 'In Progress',
        priority: 'High',
      },
    ]);

    const tasks = await loaded;
    tasks[0].title = 'Mutated outside service';

    expect((await firstValueFrom(service.getTaskById(1)))?.title).toBe('Learn Angular');
  });

  it('searches task titles and descriptions without changing the stored tasks', async () => {
    expect((await firstValueFrom(service.searchTasks(' angular '))).map(task => task.id)).toEqual([1]);
    expect((await firstValueFrom(service.searchTasks('interfaces'))).map(task => task.id)).toEqual([2]);
    expect((await firstValueFrom(service.searchTasks('no match'))).length).toBe(0);
  });

  it('rejects a 404 response and leaves no outstanding requests', async () => {
    const loaded = firstValueFrom(service.loadTasks());
    const request = httpTesting.expectOne('/assets/tasks.json');

    expect(request.request.method).toBe('GET');
    request.flush('Not found', {
      status: 404,
      statusText: 'Not Found',
    });

    await expect(loaded).rejects.toMatchObject({ status: 404 });
  });

  it('rejects malformed JSON and leaves no outstanding requests', async () => {
    const loaded = firstValueFrom(service.loadTasks());
    const request = httpTesting.expectOne('/assets/tasks.json');

    request.flush({ tasks: 'wrong shape' });

    await expect(loaded).rejects.toThrow(
      'Invalid response: expected an array.',
    );
  });
});
