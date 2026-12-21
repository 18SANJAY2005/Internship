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

  it('emits a trimmed task draft', () => {
    fixture.componentInstance.form.setValue({
      title: '  Write tests  ',
      description: '  Cover routing  ',
      priority: 'High',
      status: 'Pending',
      startDate: '',
      dueDate: '',
      tags: [],
    });

    let created: TaskDraft | undefined;
    fixture.componentInstance.taskCreated.subscribe(task => (created = task));
    fixture.componentInstance.submitTask();

    expect(created).toEqual({
      title: 'Write tests',
      description: 'Cover routing',
      priority: 'High',
      status: 'Pending',
      startDate: undefined,
      dueDate: undefined,
      tags: [],
    });
  });

  it('rejects blank titles', () => {
    let created: TaskDraft | undefined;
    fixture.componentInstance.taskCreated.subscribe(task => (created = task));
    fixture.componentInstance.form.controls.title.setValue('   ');
    fixture.componentInstance.submitTask();

    expect(created).toBeUndefined();
    expect(fixture.componentInstance.form.controls.title.invalid).toBe(true);
  });

  it('enforces title minimum and maximum lengths', () => {
    const title = fixture.componentInstance.form.controls.title;

    title.setValue('ab');
    expect(title.hasError('minlength')).toBe(true);

    title.setValue('x'.repeat(81));
    expect(title.hasError('maxlength')).toBe(true);

    title.setValue('x'.repeat(80));
    expect(title.valid).toBe(true);
  });

  it('loads an editing task and emits an update', () => {
    fixture.componentRef.setInput('editingTask', {
      id: 2,
      title: 'Practise TypeScript',
      description: 'Old description',
      status: 'Pending',
      priority: 'Medium',
    });
    fixture.detectChanges();

    fixture.componentInstance.form.controls.title.setValue('Practise Angular');
    fixture.componentInstance.form.controls.priority.setValue('High');
    fixture.componentInstance.form.controls.status.setValue('Pending');

    let updated: TaskDraft | undefined;
    fixture.componentInstance.taskUpdated.subscribe(task => (updated = task));
    fixture.componentInstance.submitTask();

    expect(updated).toEqual({
      title: 'Practise Angular',
      description: 'Old description',
      priority: 'High',
      status: 'Pending',
      startDate: undefined,
      dueDate: undefined,
      tags: [],
    });
  });

  it('rejects due dates earlier than start dates', () => {
    fixture.componentInstance.form.controls.startDate.setValue('2026-12-20');
    fixture.componentInstance.form.controls.dueDate.setValue('2026-12-19');
    fixture.componentInstance.form.markAllAsTouched();

    expect(fixture.componentInstance.form.hasError('dueBeforeStart')).toBe(true);
  });

  it('rejects blank checklist entries', () => {
    fixture.componentInstance.addChecklistItem();
    fixture.componentInstance.tags.controls[0].markAsTouched();

    expect(fixture.componentInstance.tags.invalid).toBe(true);

    fixture.componentInstance.tags.controls[0].setValue('angular');
    expect(fixture.componentInstance.tags.valid).toBe(true);
  });
});
