import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { TaskService } from './task';

describe('Task', () => {
  let service: TaskService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TaskService);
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
      id: 4,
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

  it('returns delayed defensive copies from getTasks', async () => {
    let emittedSynchronously = false;
    service.getTasks().subscribe(() => emittedSynchronously = true);
    expect(emittedSynchronously).toBe(false);

    const tasks = await firstValueFrom(service.getTasks());
    tasks[0].title = 'Mutated outside service';

    expect((await firstValueFrom(service.getTasks()))[0].title).toBe('Learn Angular');
  });

  it('searches task titles and descriptions without changing the stored tasks', async () => {
    expect((await firstValueFrom(service.searchTasks(' angular '))).map(task => task.id)).toEqual([1]);
    expect((await firstValueFrom(service.searchTasks('interfaces'))).map(task => task.id)).toEqual([2]);
    expect((await firstValueFrom(service.searchTasks('no match'))).length).toBe(0);
  });
});
