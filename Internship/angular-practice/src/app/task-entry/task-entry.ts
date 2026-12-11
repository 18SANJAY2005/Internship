
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Task, TaskDraft } from '../task-list/task.model';

@Component({
  selector: 'app-task-entry',
  templateUrl: './task-entry.html',
  styleUrl: './task-entry.css',
})
export class TaskEntry {

  // Receive the task selected for editing.
  @Input() editingTask: Task | null = null;

  // Events sent to the parent.
  @Output() readonly taskCreated = new EventEmitter<TaskDraft>();
  @Output() readonly taskUpdated = new EventEmitter<TaskDraft>();
  @Output() readonly taskEditCancelled = new EventEmitter<void>();

  titleError: string | null = null;
  priorityError: string | null = null;

  submitTask(
    event: SubmitEvent,
    title: string,
    description: string,
    priority: string,
    form: HTMLFormElement,
  ): void {

    event.preventDefault();

    const trimmedTitle = title.trim();

    // Validate title.
    this.titleError = trimmedTitle
      ? null
      : 'A task title is required.';

    // Validate priority.
    this.priorityError = this.isPriority(priority)
      ? null
      : 'Choose a valid priority.';

    if (!trimmedTitle || !this.isPriority(priority)) {
      return;
    }

    const taskData: TaskDraft = {
      title: trimmedTitle,
      description: description.trim(),
      priority,
    };

    if (this.editingTask) {
      // Update existing task.
      this.taskUpdated.emit(taskData);
      form.reset();
    } else {
      // Create new task.
      this.taskCreated.emit(taskData);
      form.reset();
    }

    this.titleError = null;
    this.priorityError = null;
  }

  cancelEdit(form: HTMLFormElement): void {
    form.reset();
    this.titleError = null;
    this.priorityError = null;
    this.taskEditCancelled.emit();
  }

  private isPriority(
    value: string
  ): value is TaskDraft['priority'] {
    return (
      value === 'Low' ||
      value === 'Medium' ||
      value === 'High'
    );
  }
}
