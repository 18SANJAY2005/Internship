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

  it('does not emit a task with a blank title or invalid priority', async () => {
    let createdTask: TaskDraft | undefined;
    fixture.componentInstance.taskCreated.subscribe((task) => (createdTask = task));
    const compiled = fixture.nativeElement as HTMLElement;
    const form = compiled.querySelector<HTMLFormElement>('form');
    const title = compiled.querySelector<HTMLInputElement>('#task-title');
    const priority = compiled.querySelector<HTMLSelectElement>('#task-priority');
    if (!form || !title || !priority) {
      throw new Error('Task entry form was not rendered');
    }

    title.value = '   ';
    priority.value = 'Medium';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(createdTask).toBeUndefined();
    expect(fixture.componentInstance.titleError).toBe('A task title is required.');
    expect(compiled.querySelector('#task-title-error')?.textContent).toContain(
      'A task title is required.',
    );

    title.value = 'A task';
    priority.value = 'Urgent';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(createdTask).toBeUndefined();
    expect(fixture.componentInstance.priorityError).toBe('Choose a valid priority.');
    fixture.detectChanges();
    expect(compiled.querySelector('#task-priority-error')?.textContent).toContain(
      'Choose a valid priority.',
    );
  });

  it('emits an update for the task being edited', () => {
    fixture.componentRef.setInput('editingTask', {
      id: 2,
      title: 'Practise TypeScript',
      description: 'Old description',
      status: 'Pending',
      priority: 'Medium',
    });
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const form = compiled.querySelector<HTMLFormElement>('form');
    const title = compiled.querySelector<HTMLInputElement>('#task-title');
    const description = compiled.querySelector<HTMLTextAreaElement>('#task-description');
    const priority = compiled.querySelector<HTMLSelectElement>('#task-priority');
    if (!form || !title || !description || !priority) {
      throw new Error('Task entry form was not rendered');
    }

    title.value = '  Practise Angular  ';
    description.value = '  Build reusable components  ';
    priority.value = 'High';

    let updatedTask: TaskDraft | undefined;
    fixture.componentInstance.taskUpdated.subscribe((task) => (updatedTask = task));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(updatedTask).toEqual({
      title: 'Practise Angular',
      description: 'Build reusable components',
      priority: 'High',
    });
  });

  it('cancels editing and restores the form to add mode', () => {
    fixture.componentRef.setInput('editingTask', {
      id: 2,
      title: 'Practise TypeScript',
      description: 'Old description',
      status: 'Pending',
      priority: 'Medium',
    });
    fixture.detectChanges();

    let cancelled = false;
    fixture.componentInstance.taskEditCancelled.subscribe(() => (cancelled = true));

    const compiled = fixture.nativeElement as HTMLElement;
    const form = compiled.querySelector<HTMLFormElement>('form');
    if (!form) {
      throw new Error('Task entry form was not rendered');
    }

    fixture.componentInstance.cancelEdit(form);
    fixture.detectChanges();

    expect(cancelled).toBe(true);
  });
});
