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
    });

    let created: TaskDraft | undefined;
    fixture.componentInstance.taskCreated.subscribe(task => (created = task));
    fixture.componentInstance.submitTask();

    expect(created).toEqual({
      title: 'Write tests',
      description: 'Cover routing',
      priority: 'High',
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

    let updated: TaskDraft | undefined;
    fixture.componentInstance.taskUpdated.subscribe(task => (updated = task));
    fixture.componentInstance.submitTask();

    expect(updated).toEqual({
      title: 'Practise Angular',
      description: 'Old description',
      priority: 'High',
    });
  });
});
