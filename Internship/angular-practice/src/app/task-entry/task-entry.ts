import { Component, EventEmitter, Output } from '@angular/core';
import { TaskDraft } from '../task-list/task.model';

@Component({
  selector: 'app-task-entry',
  templateUrl: './task-entry.html',
  styleUrl: './task-entry.css',
})
export class TaskEntry {
  @Output() readonly taskCreated = new EventEmitter<TaskDraft>();

  createTask(
    event: SubmitEvent,
    title: string,
    description: string,
    priority: string,
    form: HTMLFormElement,
  ): void {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || !this.isPriority(priority)) {
      return;
    }

    this.taskCreated.emit({
      title: trimmedTitle,
      description: description.trim(),
      priority,
    });
    form.reset();
  }

  private isPriority(value: string): value is TaskDraft['priority'] {
    return value === 'Low' || value === 'Medium' || value === 'High';
  }
}
