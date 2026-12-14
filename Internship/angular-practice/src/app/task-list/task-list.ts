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
  @Input() statusFilter: TaskStatusFilter = 'All';
  @Input() priorityFilter: TaskPriorityFilter = 'All';
  @Input() searchTerm = '';

  @Output() readonly taskSelected = new EventEmitter<Task>();
  @Output() readonly taskCompleted = new EventEmitter<Task>();
  @Output() readonly taskDeleted = new EventEmitter<number>();
  @Output() readonly taskEditRequested = new EventEmitter<Task>();

  @Output() readonly statusFilterChanged =
    new EventEmitter<TaskStatusFilter>();

  @Output() readonly priorityFilterChanged =
    new EventEmitter<TaskPriorityFilter>();

  @Output() readonly searchTermChanged = new EventEmitter<string>();

  isLoading = false;
  errorMessage: string | null = null;

  get filteredTasks(): Task[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.tasks.filter(task => {
      const matchesStatus =
        this.statusFilter === 'All' ||
        task.status === this.statusFilter;

      const matchesPriority =
        this.priorityFilter === 'All' ||
        task.priority === this.priorityFilter;

      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search);

      return matchesStatus && matchesPriority && matchesSearch;
    });
  }

  get completedTaskCount(): number {
    return this.tasks.filter(
      task => task.status === 'Completed'
    ).length;
  }

  setStatusFilter(value: string): void {
    switch (value) {
      case 'All':
      case 'Pending':
      case 'In Progress':
      case 'Completed':
        this.statusFilterChanged.emit(value);
        break;
    }
  }

  setPriorityFilter(value: string): void {
    switch (value) {
      case 'All':
      case 'Low':
      case 'Medium':
      case 'High':
        this.priorityFilterChanged.emit(value);
        break;
    }
  }

  setSearchTerm(value: string): void {
    this.searchTermChanged.emit(value);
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

  requestEdit(task: Task): void {
    this.taskEditRequested.emit(task);
  }
}