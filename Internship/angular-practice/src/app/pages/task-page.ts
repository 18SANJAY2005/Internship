import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { TaskList } from '../task-list/task-list';
import { TaskService } from '../services/task';
import { Task } from '../task-list/task.model';

type TaskStatusFilter = Task['status'] | 'All';
type TaskPriorityFilter = Task['priority'] | 'All';

@Component({
  selector: 'app-tasks-page',
  imports: [TaskList],
  templateUrl: './task-page.html',
})
export class TasksPage {
  private readonly taskService = inject(TaskService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  tasks = this.taskService.getTasks();

  statusFilter: TaskStatusFilter = 'All';
  priorityFilter: TaskPriorityFilter = 'All';
  searchTerm = '';

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      const status = params.get('status');
      const priority = params.get('priority');
      const search = params.get('search');

      this.statusFilter =
        status === 'Pending' ||
        status === 'In Progress' ||
        status === 'Completed'
          ? status
          : 'All';

      this.priorityFilter =
        priority === 'Low' ||
        priority === 'Medium' ||
        priority === 'High'
          ? priority
          : 'All';

      this.searchTerm = search ?? '';
    });
  }

  setStatusFilter(status: TaskStatusFilter): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        status: status === 'All' ? null : status,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  setPriorityFilter(priority: TaskPriorityFilter): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        priority: priority === 'All' ? null : priority,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  setSearchTerm(search: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: search.trim() || null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  viewTask(task: Task): void {
    this.router.navigate(['/tasks', task.id]);
  }

  editTask(task: Task): void {
    this.router.navigate(['/tasks', task.id, 'edit']);
  }

  completeTask(task: Task): void {
    this.taskService.completeTask(task.id);
    this.tasks = this.taskService.getTasks();
  }

  deleteTask(id: number): void {
    this.taskService.deleteTask(id);
    this.tasks = this.taskService.getTasks();
  }
}