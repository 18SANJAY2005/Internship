
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Task } from './task.model';

type TaskStatusFilter = Task['status'] | 'All';
type TaskPriorityFilter = Task['priority'] | 'All';

@Component({
  selector: 'app-task-list',
  imports: [],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {
  @Input({ required: true }) tasks: Task[] = [];

  @Output() readonly taskSelected = new EventEmitter<Task>();
  @Output() readonly taskCompleted = new EventEmitter<Task>();
  @Output() readonly taskDeleted = new EventEmitter<number>();

  // New output for editing a task.
  @Output() readonly taskEditRequested = new EventEmitter<Task>();

  statusFilter: TaskStatusFilter = 'All';
  priorityFilter: TaskPriorityFilter = 'All';

  isLoading = false;
  errorMessage: string | null = null;

  get filteredTasks(): Task[] {
    return this.tasks.filter((task) => {
      const matchesStatus =
        this.statusFilter === 'All' ||
        task.status === this.statusFilter;

      const matchesPriority =
        this.priorityFilter === 'All' ||
        task.priority === this.priorityFilter;

      return matchesStatus && matchesPriority;
    });
  }

  get completedTaskCount(): number {
    return this.tasks.filter(
      (task) => task.status === 'Completed'
    ).length;
  }

  setStatusFilter(value: string): void {
    switch (value) {
      case 'All':
      case 'Pending':
      case 'In Progress':
      case 'Completed':
        this.statusFilter = value;
        break;
    }
  }

  setPriorityFilter(value: string): void {
    switch (value) {
      case 'All':
      case 'Low':
      case 'Medium':
      case 'High':
        this.priorityFilter = value;
        break;
    }
  }

  selectTask(task: Task): void {
    this.taskSelected.emit(task);
  }

  requestCompletion(task: Task): void {
    this.taskCompleted.emit(task);
  }

  requestDeletion(task: Task): void {
    this.taskDeleted.emit(task.id);
  }

  // Request the parent to edit the selected task.
  requestEdit(task: Task): void {
    this.taskEditRequested.emit(task);
  }
}
