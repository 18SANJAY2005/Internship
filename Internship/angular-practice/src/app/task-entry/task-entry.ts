
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskDraft } from '../task-list/task.model';
import { TaskService } from '../services/task';

type TaskEntryForm = FormGroup<{
  title: FormControl<string>;
  description: FormControl<string>;
  priority: FormControl<TaskDraft['priority']>;
}>;

@Component({
  selector: 'app-task-entry',
  imports: [ReactiveFormsModule],
  templateUrl: './task-entry.html',
  styleUrl: './task-entry.css',
})
export class TaskEntry {
  private readonly taskService = inject(TaskService);

  private currentEditingTask: Task | null = null;

  @Input()
  set editingTask(task: Task | null) {
    this.currentEditingTask = task;
    if (task) {
      this.form.reset({
        title: task.title,
        description: task.description,
        priority: task.priority,
      });
    } else {
      this.form.reset({
        title: '',
        description: '',
        priority: 'Medium',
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
        Validators.maxLength(100),
        Validators.pattern(/\S(?:.*\S)?/),
      ],
    }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
    priority: new FormControl<TaskDraft['priority']>('Medium', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  submitted = false;

  submitTask(): void {
    this.submitted = true;
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const title = raw.title.trim();
    if (this.taskService.hasDuplicateTitle(title, this.currentEditingTask?.id)) {
      this.form.controls.title.setErrors({ duplicate: true });
      return;
    }

    const draft: TaskDraft = {
      title,
      description: raw.description.trim(),
      priority: raw.priority,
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
}
