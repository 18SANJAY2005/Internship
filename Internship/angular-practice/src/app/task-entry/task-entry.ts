
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { trimmedTextValidator } from '../validators/trimmed-text.validator';
import { taskDatesValidator } from '../validators/task-dates.validator';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { Task, TaskDraft } from '../task-list/task.model';
import { TaskService } from '../services/task';

type TaskEntryForm = FormGroup<{
  title: FormControl<string>;
  description: FormControl<string>;
  priority: FormControl<TaskDraft['priority']>;
  status: FormControl<TaskDraft['status']>;
  startDate: FormControl<string>;
  dueDate: FormControl<string>;
  tags: FormArray<FormControl<string>>;
}>;

@Component({
  selector: 'app-task-entry',
  imports: [ReactiveFormsModule],
  templateUrl: './task-entry.html',
  styleUrl: './task-entry.css',
})
export class TaskEntry {
  private readonly taskService = inject(TaskService);
  private readonly fb = inject(FormBuilder);

  private currentEditingTask: Task | null = null;

  @Input()
  set editingTask(task: Task | null) {
    this.currentEditingTask = task;

    if (task) {
      this.form.reset({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        startDate: task.startDate ?? '',
        dueDate: task.dueDate ?? '',
        tags: [],
      });
      this.setTags(task.tags ?? []);
    } else {
      this.form.reset({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Pending',
        startDate: '',
        dueDate: '',
        tags: [],
      });
    }
  }

  get editingTask(): Task | null {
    return this.currentEditingTask;
  }

  @Output() readonly taskCreated = new EventEmitter<TaskDraft>();
  @Output() readonly taskUpdated = new EventEmitter<TaskDraft>();
  @Output() readonly taskEditCancelled = new EventEmitter<void>();

  readonly form: TaskEntryForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(80),
        trimmedTextValidator(),
      ],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
    priority: new FormControl<TaskDraft['priority']>('Medium', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    status: new FormControl<TaskDraft['status']>('Pending', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    startDate: new FormControl('', { nonNullable: true }),
    dueDate: new FormControl('', { nonNullable: true }),
    tags: this.fb.array<FormControl<string>>([]),
  }, { validators: taskDatesValidator });

  submitted = false;

  // Let the parent page know whether the form has unsaved changes.
  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  submitTask(): void {
    this.submitted = true;
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const title = raw.title.trim();

    if (
      this.taskService.hasDuplicateTitle(
        title,
        this.currentEditingTask?.id
      )
    ) {
      this.form.controls.title.setErrors({ duplicate: true });
      return;
    }

    const draft: TaskDraft = {
      title,
      description: raw.description.trim(),
      priority: raw.priority,
      status: raw.status,
      startDate: raw.startDate || undefined,
      dueDate: raw.dueDate || undefined,
      tags: raw.tags
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0),
    };

    if (this.currentEditingTask) {
      this.taskUpdated.emit(draft);
    } else {
      this.taskCreated.emit(draft);
    }
  }

  cancelEdit(): void {
    this.taskEditCancelled.emit();
  }
  readonly checklist = this.fb.nonNullable.array<FormControl<string>>([]);

  get tags(): FormArray<FormControl<string>> {
    return this.form.controls.tags;
  }

  addChecklistItem(): void {
    this.tags.push(this.fb.nonNullable.control('', Validators.required));
  }

  removeChecklistItem(index: number): void {
    this.tags.removeAt(index);
  }

  private setTags(tags: string[]): void {
    this.tags.clear();
    tags.forEach(tag =>
      this.tags.push(this.fb.nonNullable.control(tag, Validators.required)),
    );
  }
}
