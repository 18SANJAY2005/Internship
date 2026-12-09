import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskEntry } from './task-entry';
import { TaskDraft } from '../task-list/task.model';

describe('TaskEntry', () => {
  let fixture: ComponentFixture<TaskEntry>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskEntry],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskEntry);
    fixture.detectChanges();
  });

  it('emits a trimmed typed task draft and resets the form', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const form = compiled.querySelector<HTMLFormElement>('form');
    const title = compiled.querySelector<HTMLInputElement>('#task-title');
    const description = compiled.querySelector<HTMLTextAreaElement>('#task-description');
    const priority = compiled.querySelector<HTMLSelectElement>('#task-priority');
    if (!form || !title || !description || !priority) {
      throw new Error('Task entry form was not rendered');
    }

    title.value = '  Write tests  ';
    description.value = '  Cover the task flow  ';
    priority.value = 'High';

    let createdTask: TaskDraft | undefined;
    fixture.componentInstance.taskCreated.subscribe((task) => (createdTask = task));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(createdTask).toEqual({
      title: 'Write tests',
      description: 'Cover the task flow',
      priority: 'High',
    });
    expect(title.value).toBe('');
    expect(description.value).toBe('');
  });

  it('does not emit a task with a blank title or invalid priority', () => {
    let createdTask: TaskDraft | undefined;
    fixture.componentInstance.taskCreated.subscribe((task) => (createdTask = task));
    const form = document.createElement('form');

    fixture.componentInstance.createTask(
      new SubmitEvent('submit', { cancelable: true }),
      '   ',
      '',
      'Medium',
      form,
    );
    fixture.componentInstance.createTask(
      new SubmitEvent('submit', { cancelable: true }),
      'A task',
      '',
      'Urgent',
      form,
    );

    expect(createdTask).toBeUndefined();
  });
});
