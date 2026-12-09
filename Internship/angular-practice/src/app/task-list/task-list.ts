
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Task } from './task.model';
import { TaskService } from '../services/task';

type TaskStatusFilter = Task['status'] | 'All';
type TaskPriorityFilter = Task['priority'] | 'All';

@Component({
  selector: 'app-task-list',
  imports: [],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {
  private taskService = inject(TaskService);
  @Input({ required: true }) tasks: Task[] = [];

  @Output() readonly taskSelected = new EventEmitter<Task>();
  @Output() readonly taskCompleted = new EventEmitter<Task>();

  statusFilter: TaskStatusFilter = 'All';
  priorityFilter: TaskPriorityFilter = 'All';

  get filteredTasks(): Task[] {
    return this.tasks.filter((task) => {
      const matchesStatus = this.statusFilter === 'All' || task.status === this.statusFilter;
      const matchesPriority = this.priorityFilter === 'All' || task.priority === this.priorityFilter;
      return matchesStatus && matchesPriority;
    });
  }

  get completedTaskCount(): number {
    return this.tasks.filter((task) => task.status === 'Completed').length;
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
  isLoading = false;
  errorMessage: string | null = null;
}
