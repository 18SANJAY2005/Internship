import { TestBed } from '@angular/core/testing';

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

  it('deletes tasks and looks up tasks safely', () => {
    const task = service.getTaskById(1);
    expect(task?.title).toBe('Learn Angular');

    if (task) {
      task.title = 'Mutated outside service';
    }

    expect(service.getTaskById(1)?.title).toBe('Learn Angular');

    service.deleteTask(1);
    expect(service.getTaskById(1)).toBeUndefined();
  });

  it('returns defensive copies from getTasks', () => {
    const tasks = service.getTasks();
    tasks[0].title = 'Mutated outside service';

    expect(service.getTasks()[0].title).toBe('Learn Angular');
  });
});
